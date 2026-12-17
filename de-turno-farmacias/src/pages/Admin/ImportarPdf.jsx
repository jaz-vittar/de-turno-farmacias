import { useId, useRef, useState } from 'react'
import { Aviso, Boton, Icono, Insignia, Paginacion, Titular } from '../../components'
import { rutas } from '../../datos/navegacion.js'
import useAlmacen from '../../hooks/useAlmacen.js'
import usePaginacion from '../../hooks/usePaginacion.js'
import { leerCronogramaPdf, publicarTurnos } from '../../servicios/admin.js'
import { textoHorario, zonaDe } from '../../utils/admin.js'
import { desdeISO, fechaCorta } from '../../utils/fechas.js'

const MAXIMO_MB = 10

const formatoMb = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 })
const tamanoArchivo = (bytes) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${formatoMb.format(bytes / 1024 / 1024)} MB`

const esPdf = (archivo) => archivo.type === 'application/pdf' || /\.pdf$/i.test(archivo.name)

export default function ImportarPdf() {
  const { farmacias, turnos } = useAlmacen()
  const idEntrada = useId()
  const refEntrada = useRef(null)

  const [archivo, setArchivo] = useState(null)
  const [arrastrando, setArrastrando] = useState(false)
  const [error, setError] = useState('')
  const [estado, setEstado] = useState('eligiendo') // eligiendo | leyendo | revisando | publicando | publicado
  const [leidos, setLeidos] = useState([])
  const [publicados, setPublicados] = useState(0)

  const yaCargado = (t) => turnos.some((c) => c.farmaciaId === t.farmaciaId && c.fecha === t.fecha)
  const nuevos = leidos.filter((t) => !yaCargado(t))
  const paginacion = usePaginacion(leidos, 10)
  const farmaciaDe = (id) => farmacias.find((f) => f.id === id)

  function elegir(lista) {
    const elegido = lista?.[0]
    if (!elegido) return
    if (!esPdf(elegido)) {
      setError('Ese archivo no es un PDF. Elegí el cronograma en PDF.')
      return
    }
    if (elegido.size > MAXIMO_MB * 1024 * 1024) {
      setError(`El PDF pesa más de ${MAXIMO_MB} MB. Probá con una versión más liviana.`)
      return
    }
    setError('')
    setArchivo(elegido)
  }

  function reiniciar() {
    setArchivo(null)
    setLeidos([])
    setError('')
    setEstado('eligiendo')
    paginacion.setPagina(1)
    if (refEntrada.current) refEntrada.current.value = ''
  }

  async function leer() {
    setEstado('leyendo')
    setError('')
    try {
      const resultado = await leerCronogramaPdf(archivo)
      setLeidos(resultado)
      paginacion.setPagina(1)
      setEstado('revisando')
    } catch {
      setError('No pudimos leer el PDF. Revisá que sea el cronograma oficial y probá de nuevo.')
      setEstado('eligiendo')
    }
  }

  async function publicar() {
    setEstado('publicando')
    try {
      setPublicados(await publicarTurnos(leidos))
      setEstado('publicado')
    } catch {
      setError('No pudimos publicar los turnos. Probá de nuevo.')
      setEstado('revisando')
    }
  }

  return (
    <div className="admin-pagina admin-pagina--angosta">
      <title>Importar PDF · Administración · de turno</title>

      <Titular
        antetitulo="Carga automática"
        descripcion="Subí el PDF del cronograma oficial. Leemos las fechas y farmacias y te mostramos todo antes de publicarlo."
      >
        Importar <em>cronograma</em>
      </Titular>

      {estado === 'publicado' && (
        <Aviso
          tipo="exito"
          titulo={publicados ? `Publicamos ${publicados} ${publicados === 1 ? 'turno' : 'turnos'}` : 'No había turnos nuevos'}
          accion={
            <Boton variante="secundario" tamano="chico" ruta={rutas.adminTurnos}>
              Ver cronograma
            </Boton>
          }
        >
          {publicados ? 'Ya se ven en el sitio.' : 'Todos los turnos del PDF ya estaban cargados.'}{' '}
          <button type="button" className="admin-enlace" onClick={reiniciar}>
            Importar otro PDF
          </button>
        </Aviso>
      )}

      {(estado === 'eligiendo' || estado === 'leyendo') && (
        <>
          {!archivo ? (
            <label
              htmlFor={idEntrada}
              className={`admin-zona-archivo${arrastrando ? ' admin-zona-archivo--arrastrando' : ''}`}
              onDragOver={(e) => {
                e.preventDefault()
                setArrastrando(true)
              }}
              onDragLeave={() => setArrastrando(false)}
              onDrop={(e) => {
                e.preventDefault()
                setArrastrando(false)
                elegir(e.dataTransfer.files)
              }}
            >
              <span className="admin-zona-archivo__icono" aria-hidden="true">
                <Icono nombre="archivoSubir" tamano={28} />
              </span>
              <span className="admin-zona-archivo__titulo">Elegí el PDF o soltalo acá</span>
              <span className="admin-zona-archivo__ayuda">
                Ej.: cronograma-diciembre-2026.pdf · hasta {MAXIMO_MB} MB
              </span>
              <input
                ref={refEntrada}
                id={idEntrada}
                type="file"
                accept="application/pdf,.pdf"
                className="admin-zona-archivo__entrada"
                onChange={(e) => elegir(e.target.files)}
              />
            </label>
          ) : (
            <div className="admin-tarjeta admin-archivo">
              <span className="admin-archivo__icono" aria-hidden="true">
                <Icono nombre="archivoSubir" tamano={22} />
              </span>
              <div className="admin-archivo__textos">
                <p className="admin-archivo__nombre">{archivo.name}</p>
                <p className="admin-archivo__tamano">{tamanoArchivo(archivo.size)}</p>
              </div>
              <div className="admin-archivo__botones">
                <Boton variante="secundario" onClick={reiniciar} disabled={estado === 'leyendo'}>
                  Cambiar
                </Boton>
                <Boton onClick={leer} disabled={estado === 'leyendo'}>
                  {estado === 'leyendo' ? 'Leyendo el PDF…' : 'Leer cronograma'}
                </Boton>
              </div>
            </div>
          )}
          {error && <Aviso tipo="error">{error}</Aviso>}
        </>
      )}

      {(estado === 'revisando' || estado === 'publicando') && (
        <section className="admin-tarjeta admin-tarjeta--tabla" aria-labelledby="titulo-revision">
          <div className="admin-tarjeta__cabecera">
            <div>
              <h2 id="titulo-revision" className="admin-tarjeta__titulo">
                Revisá antes de publicar
              </h2>
              <p className="admin-tarjeta__bajada">
                Encontramos {leidos.length} turnos en {archivo?.name}. {nuevos.length < leidos.length &&
                  `${leidos.length - nuevos.length} ya estaban cargados y no se repiten.`}
              </p>
            </div>
          </div>

          {/* SOLO PROTOTIPO: hasta que el backend lea el PDF, la lista es de ejemplo */}
          <Aviso tipo="atencion">
            Prototipo: todavía no leemos el archivo de verdad. Estos turnos son de ejemplo para probar la revisión.
          </Aviso>

          <div className="admin-tabla__contenedor">
            <table className="admin-tabla admin-tabla--importar">
              <thead>
                <tr>
                  <th scope="col">Fecha</th>
                  <th scope="col">Farmacia</th>
                  <th scope="col">Zona</th>
                  <th scope="col">Horario</th>
                  <th scope="col">Estado</th>
                </tr>
              </thead>
              <tbody>
                {paginacion.visibles.map((turno) => {
                  const farmacia = farmaciaDe(turno.farmaciaId)
                  const zona = zonaDe(farmacia?.zona)
                  const repetido = yaCargado(turno)
                  return (
                    <tr key={turno.id}>
                      <td className="admin-tabla__fecha">{fechaCorta(desdeISO(turno.fecha))}</td>
                      <td>{farmacia?.nombre ?? 'Farmacia no encontrada'}</td>
                      <td>
                        <Insignia variante={zona.insignia}>{zona.etiqueta}</Insignia>
                      </td>
                      <td className="admin-tabla__horario">{textoHorario(turno)}</td>
                      <td>
                        <Insignia variante={repetido ? 'cerrada' : 'nueva'}>{repetido ? 'Ya cargado' : 'Nuevo'}</Insignia>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <Paginacion
            {...paginacion}
            onCambiar={paginacion.setPagina}
            nombre="turnos"
            className="admin-tarjeta__paginacion"
          />

          {error && <Aviso tipo="error">{error}</Aviso>}

          <div className="admin-formulario__botones admin-formulario__botones--fila">
            <Boton onClick={publicar} disabled={estado === 'publicando' || !nuevos.length}>
              {estado === 'publicando'
                ? 'Publicando…'
                : nuevos.length
                  ? `Publicar ${nuevos.length} ${nuevos.length === 1 ? 'turno' : 'turnos'}`
                  : 'No hay turnos nuevos'}
            </Boton>
            <Boton variante="secundario" onClick={reiniciar} disabled={estado === 'publicando'}>
              Descartar
            </Boton>
          </div>
        </section>
      )}
    </div>
  )
}
