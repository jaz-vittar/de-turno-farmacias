import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import {
  Aviso,
  AvisoFlotante,
  Boton,
  Campo,
  EstadoVacio,
  Insignia,
  Paginacion,
  Segmentado,
  TarjetaDato,
  Titular,
} from '../../components'
import { feriados } from '../../datos/feriados.js'
import { rutas } from '../../datos/navegacion.js'
import { zonas } from '../../datos/zonas.js'
import useAlmacen from '../../hooks/useAlmacen.js'
import useDestello from '../../hooks/useDestello.js'
import usePaginacion from '../../hooks/usePaginacion.js'
import { guardarTurno, quitarTurno, restaurarTurno } from '../../servicios/admin.js'
import { horariosTurno, llevarA, textoHorario, textoSemana, zonaDe } from '../../utils/admin.js'
import { aISO, desdeISO, fechaCorta } from '../../utils/fechas.js'

const DIAS_PARA_CARGAR = 21 // fechas que ofrece el formulario, desde hoy

const mayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1)
const fechaTabla = (iso) => mayuscula(fechaCorta(desdeISO(iso)))

function sumarDias(fecha, dias) {
  const copia = new Date(fecha)
  copia.setDate(copia.getDate() + dias)
  return copia
}

const formularioVacio = (fecha) => ({ id: null, fecha, farmaciaId: '', horario: horariosTurno[0].valor })

export default function TurnosAdmin() {
  const { farmacias, turnos } = useAlmacen()
  const [refFormulario, destellar] = useDestello()
  const refPrimerCampo = useRef(null)

  const hoy = new Date()
  const hoyISO = aISO(hoy)
  const finSemana = sumarDias(hoy, 6)
  const finSemanaISO = aISO(finSemana)

  const [formulario, setFormulario] = useState(() => formularioVacio(aISO(sumarDias(new Date(), 1))))
  const [errores, setErrores] = useState({})
  const [errorGuardar, setErrorGuardar] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState(null) // { texto, deshacer? }

  const farmaciaDe = (id) => farmacias.find((f) => f.id === id)

  // ---- Datos de la semana ----
  const deLaSemana = turnos.filter((t) => t.fecha >= hoyISO && t.fecha <= finSemanaISO)
  let huecos = 0 // cada día en que una zona queda sin farmacia de turno
  for (let i = 0; i < 7; i++) {
    const fecha = aISO(sumarDias(hoy, i))
    const zonasConTurno = new Set(
      deLaSemana.filter((t) => t.fecha === fecha).map((t) => farmaciaDe(t.farmaciaId)?.zona),
    )
    huecos += zonas.filter((z) => !zonasConTurno.has(z.valor)).length
  }
  const proximoFeriado = feriados.find((f) => f.fecha >= hoyISO)

  // ---- Tabla: de hoy en adelante, por fecha y farmacia ----
  const proximos = turnos
    .filter((t) => t.fecha >= hoyISO)
    .sort(
      (a, b) =>
        a.fecha.localeCompare(b.fecha) ||
        (farmaciaDe(a.farmaciaId)?.nombre ?? '').localeCompare(farmaciaDe(b.farmaciaId)?.nombre ?? ''),
    )
  const paginacion = usePaginacion(proximos, 10)

  // ---- Opciones del formulario ----
  const fechas = Array.from({ length: DIAS_PARA_CARGAR }, (_, i) => aISO(sumarDias(hoy, i)))
  if (formulario.fecha && !fechas.includes(formulario.fecha)) fechas.unshift(formulario.fecha)
  const farmaciasOrdenadas = [...farmacias].sort((a, b) => a.nombre.localeCompare(b.nombre))
  // Si el turno que se edita tiene un horario distinto a los de siempre, se ofrece también
  const opcionesHorario = horariosTurno.some((h) => h.valor === formulario.horario)
    ? horariosTurno
    : [...horariosTurno, { valor: formulario.horario, etiqueta: textoHorario(separarHorario(formulario.horario)) }]

  const editando = formulario.id != null

  function cambiar(campo, valor) {
    setFormulario((actual) => ({ ...actual, [campo]: valor }))
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }))
    setErrorGuardar('')
  }

  /** Lleva la pantalla al formulario y le pone el foco. */
  function mostrarFormulario() {
    llevarA(refFormulario.current)
    refPrimerCampo.current?.focus({ preventScroll: true })
  }

  function cargarNuevo() {
    setFormulario((actual) => formularioVacio(editando ? aISO(sumarDias(hoy, 1)) : actual.fecha))
    setErrores({})
    setErrorGuardar('')
    mostrarFormulario()
    destellar() // borde verde lima difuminado, solo con el botón "Cargar turno"
  }

  function editar(turno) {
    setFormulario({ id: turno.id, fecha: turno.fecha, farmaciaId: turno.farmaciaId, horario: `${turno.desde}-${turno.hasta}` })
    setErrores({})
    setErrorGuardar('')
    mostrarFormulario()
  }

  function cancelarEdicion() {
    setFormulario(formularioVacio(aISO(sumarDias(hoy, 1))))
    setErrores({})
    setErrorGuardar('')
  }

  async function guardar(evento) {
    evento.preventDefault()
    const nuevosErrores = {}
    if (!formulario.fecha) nuevosErrores.fecha = 'Elegí la fecha.'
    if (!formulario.farmaciaId) nuevosErrores.farmaciaId = 'Elegí la farmacia.'
    // Se dibujan los errores ya, para poder llevar el cursor al primero
    flushSync(() => setErrores(nuevosErrores))
    if (Object.keys(nuevosErrores).length) {
      evento.currentTarget.querySelector('[aria-invalid="true"]')?.focus()
      return
    }

    setGuardando(true)
    try {
      const { desde, hasta } = separarHorario(formulario.horario)
      const guardado = await guardarTurno({
        ...(editando && { id: formulario.id }),
        fecha: formulario.fecha,
        farmaciaId: formulario.farmaciaId,
        desde,
        hasta,
      })
      const nombre = farmaciaDe(guardado.farmaciaId)?.nombre
      setAviso({ texto: `${editando ? 'Guardamos los cambios del turno' : 'Cargaste el turno'} de ${nombre} del ${fechaCorta(desdeISO(guardado.fecha))}.` })
      // Ir a la página de la tabla donde quedó el turno
      const conElNuevo = [...proximos.filter((t) => t.id !== guardado.id), guardado].sort(
        (a, b) =>
          a.fecha.localeCompare(b.fecha) ||
          (farmaciaDe(a.farmaciaId)?.nombre ?? '').localeCompare(farmaciaDe(b.farmaciaId)?.nombre ?? ''),
      )
      paginacion.irAItem(conElNuevo.findIndex((t) => t.id === guardado.id))
      // Queda lista para cargar otro el mismo día
      setFormulario(formularioVacio(guardado.fecha))
    } catch (error) {
      setErrorGuardar(error.message || 'No pudimos guardar el turno. Probá de nuevo.')
    }
    setGuardando(false)
  }

  async function quitar(turno) {
    await quitarTurno(turno.id)
    if (formulario.id === turno.id) cancelarEdicion()
    setAviso({
      texto: `Quitaste el turno de ${farmaciaDe(turno.farmaciaId)?.nombre} del ${fechaCorta(desdeISO(turno.fecha))}.`,
      deshacer: turno,
    })
  }

  async function deshacer() {
    const turno = aviso?.deshacer
    setAviso(null)
    if (turno) await restaurarTurno(turno)
  }

  return (
    <div className="admin-pagina">
      <title>Turnos · Administración · de turno</title>

      <Titular
        antetitulo={textoSemana(hoy, finSemana)}
        acciones={
          <>
            <Boton variante="secundario" icono="subir" ruta={rutas.adminImportar}>
              Importar PDF
            </Boton>
            <Boton icono="mas" onClick={cargarNuevo}>
              Cargar turno
            </Boton>
          </>
        }
      >
        Cronograma de <em>turnos</em>
      </Titular>

      <div className="admin-datos">
        <TarjetaDato etiqueta="Turnos cargados esta semana" valor={deLaSemana.length} />
        <TarjetaDato
          etiqueta="Días sin turno en alguna zona"
          valor={huecos}
          tono={huecos ? 'tigre' : 'verde'}
          detalle={huecos ? 'Contando cada zona por separado.' : 'Todas las zonas cubiertas.'}
        />
        <TarjetaDato
          etiqueta="Próximo feriado"
          valor={proximoFeriado ? `${proximoFeriado.fecha.slice(8)}/${proximoFeriado.fecha.slice(5, 7)} · ${proximoFeriado.nombre}` : '—'}
          texto
        />
      </div>

      <div className="admin-columnas">
        <section className="admin-tarjeta admin-tarjeta--tabla" aria-labelledby="titulo-proximos">
          <h2 id="titulo-proximos" className="admin-tarjeta__titulo">
            Próximos turnos
          </h2>

          {proximos.length ? (
            <>
              <div className="admin-tabla__contenedor">
                <table className="admin-tabla admin-tabla--turnos">
                  <thead>
                    <tr>
                      <th scope="col">Fecha</th>
                      <th scope="col">Farmacia</th>
                      <th scope="col">Zona</th>
                      <th scope="col">Horario</th>
                      <th scope="col">
                        <span className="panel-admin__oculto">Acciones</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginacion.visibles.map((turno) => {
                      const farmacia = farmaciaDe(turno.farmaciaId)
                      const zona = zonaDe(farmacia?.zona)
                      return (
                        <tr key={turno.id} className={turno.id === formulario.id ? 'admin-tabla__fila--editando' : undefined}>
                          <td className="admin-tabla__fecha">{fechaTabla(turno.fecha)}</td>
                          <td>{farmacia?.nombre ?? 'Farmacia eliminada'}</td>
                          <td>
                            <Insignia variante={zona.insignia}>{zona.etiqueta}</Insignia>
                          </td>
                          <td className="admin-tabla__horario">{textoHorario(turno)}</td>
                          <td>
                            <div className="admin-tabla__acciones">
                              <button
                                type="button"
                                className="admin-tabla__accion"
                                onClick={() => editar(turno)}
                                aria-label={`Editar turno de ${farmacia?.nombre} del ${fechaCorta(desdeISO(turno.fecha))}`}
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                className="admin-tabla__accion admin-tabla__accion--peligro"
                                onClick={() => quitar(turno)}
                                aria-label={`Quitar turno de ${farmacia?.nombre} del ${fechaCorta(desdeISO(turno.fecha))}`}
                              >
                                Quitar
                              </button>
                            </div>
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
            </>
          ) : (
            <EstadoVacio
              icono="calendario"
              titulo="No hay turnos cargados"
              descripcion="Cargá el primero con el formulario o importá el PDF del cronograma."
            />
          )}
        </section>

        <form
          ref={refFormulario}
          className={`admin-tarjeta admin-formulario admin-formulario--fijo${editando ? ' admin-formulario--editando' : ''}`}
          onSubmit={guardar}
          noValidate
          aria-labelledby="titulo-cargar-turno"
        >
          <h2 id="titulo-cargar-turno" className="admin-tarjeta__titulo">
            {editando ? 'Editar turno' : 'Cargar turno'}
          </h2>

          <Campo
            ref={refPrimerCampo}
            como="select"
            etiqueta="Fecha"
            value={formulario.fecha}
            onChange={(e) => cambiar('fecha', e.target.value)}
            error={errores.fecha}
          >
            {fechas.map((fecha) => (
              <option key={fecha} value={fecha}>
                {fechaTabla(fecha)}
              </option>
            ))}
          </Campo>

          <Campo
            como="select"
            etiqueta="Farmacia"
            value={formulario.farmaciaId}
            onChange={(e) => cambiar('farmaciaId', e.target.value)}
            error={errores.farmaciaId}
          >
            <option value="">Elegí una farmacia</option>
            {farmaciasOrdenadas.map((farmacia) => (
              <option key={farmacia.id} value={farmacia.id}>
                {farmacia.nombre} · {zonaDe(farmacia.zona).etiqueta}
              </option>
            ))}
          </Campo>

          <Segmentado
            leyenda="Horario"
            opciones={opcionesHorario}
            valor={formulario.horario}
            onCambiar={(valor) => cambiar('horario', valor)}
          />

          {errorGuardar && <Aviso tipo="error">{errorGuardar}</Aviso>}

          <div className="admin-formulario__botones">
            <Boton type="submit" bloque disabled={guardando}>
              {guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Guardar turno'}
            </Boton>
            {editando && (
              <Boton variante="secundario" bloque onClick={cancelarEdicion}>
                Cancelar edición
              </Boton>
            )}
          </div>

          {editando && (
            <p className="admin-formulario__ayuda">
              Editando el turno de {farmaciaDe(turnos.find((t) => t.id === formulario.id)?.farmaciaId)?.nombre}. Cambiá lo
              que necesites y guardá.
            </p>
          )}
        </form>
      </div>

      <AvisoFlotante
        abierto={aviso != null}
        onCerrar={() => setAviso(null)}
        duracion={aviso?.deshacer ? 8000 : 5000}
        accion={
          aviso?.deshacer && (
            <Boton variante="fantasma" tamano="chico" onClick={deshacer}>
              Deshacer
            </Boton>
          )
        }
      >
        {aviso?.texto}
      </AvisoFlotante>
    </div>
  )
}

/** "20:00-08:00" -> { desde: '20:00', hasta: '08:00' } */
function separarHorario(valor) {
  const [desde, hasta] = valor.split('-')
  return { desde, hasta }
}
