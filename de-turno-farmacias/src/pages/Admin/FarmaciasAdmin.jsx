import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import {
  Aviso,
  AvisoFlotante,
  Boton,
  Campo,
  EstadoVacio,
  Insignia,
  Interruptor,
  Modal,
  Paginacion,
  Titular,
} from '../../components'
import { zonas } from '../../datos/zonas.js'
import useAlmacen from '../../hooks/useAlmacen.js'
import usePaginacion from '../../hooks/usePaginacion.js'
import { eliminarFarmacia, guardarFarmacia } from '../../servicios/admin.js'
import { llevarA, zonaDe } from '../../utils/admin.js'
import { mostrarWhatsapp, normalizarWhatsapp } from '../../utils/formato.js'

const vacia = {
  id: null,
  nombre: '',
  direccion: '',
  zona: '',
  telefono: '',
  whatsapp: '',
  horarioHabitual: 'Lun a sáb · 8:00 a 21:00',
  verificada: false,
}

function validar(datos) {
  const errores = {}
  if (!datos.nombre.trim()) errores.nombre = 'Escribí el nombre de la farmacia.'
  if (!datos.direccion.trim()) errores.direccion = 'Escribí la dirección (calle y número).'
  if (!datos.zona) errores.zona = 'Elegí la zona.'
  if (datos.telefono.replace(/\D/g, '').length < 7) errores.telefono = 'Revisá el teléfono: parece que le faltan números.'
  if (datos.whatsapp.trim() && !normalizarWhatsapp(datos.whatsapp))
    errores.whatsapp = 'Revisá el WhatsApp: escribilo con la característica, ej: 381 555-0101.'
  return errores
}

/** Sin tildes y en minúscula, para buscar "tafi" y encontrar "Tafí". */
const normalizar = (texto = '') =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

export default function FarmaciasAdmin() {
  const { farmacias, turnos } = useAlmacen()
  const refFormulario = useRef(null)
  const refPrimerCampo = useRef(null)

  const [formulario, setFormulario] = useState(null) // null = cerrado
  const [errores, setErrores] = useState({})
  const [errorGuardar, setErrorGuardar] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [busqueda, setBusqueda] = useState('')
  const [aEliminar, setAEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)
  const [aviso, setAviso] = useState('')

  const ordenadas = [...farmacias].sort((a, b) => a.nombre.localeCompare(b.nombre))
  const buscado = normalizar(busqueda.trim())
  const filtradas = buscado
    ? ordenadas.filter((f) => normalizar(`${f.nombre} ${f.direccion} ${zonaDe(f.zona).etiqueta}`).includes(buscado))
    : ordenadas
  const paginacion = usePaginacion(filtradas, 10)
  const editando = formulario?.id != null
  const turnosDe = (id) => turnos.filter((t) => t.farmaciaId === id).length

  function abrir(datos) {
    setFormulario(datos)
    setErrores({})
    setErrorGuardar('')
    // Se espera a que el formulario esté dibujado para llevar la pantalla hasta él
    requestAnimationFrame(() => {
      llevarA(refFormulario.current)
      refPrimerCampo.current?.focus({ preventScroll: true })
    })
  }

  function cambiar(campo, valor) {
    setFormulario((actual) => ({ ...actual, [campo]: valor }))
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }))
    setErrorGuardar('')
  }

  async function guardar(evento) {
    evento.preventDefault()
    const nuevosErrores = validar(formulario)
    // Se dibujan los errores ya, para poder llevar el cursor al primero
    flushSync(() => setErrores(nuevosErrores))
    if (Object.keys(nuevosErrores).length) {
      evento.currentTarget.querySelector('[aria-invalid="true"]')?.focus()
      return
    }

    setGuardando(true)
    try {
      const { id, ...datos } = formulario
      const guardada = await guardarFarmacia({
        ...(id && { id }),
        ...datos,
        nombre: datos.nombre.trim(),
        direccion: datos.direccion.trim(),
        telefono: datos.telefono.trim(),
        whatsapp: datos.whatsapp.trim() ? normalizarWhatsapp(datos.whatsapp) : null,
        horarioHabitual: datos.horarioHabitual.trim(),
      })
      setAviso(id ? `Guardamos los cambios de ${guardada.nombre}.` : `Agregaste ${guardada.nombre}.`)
      setFormulario(null)
      // Mostrar la página de la tabla donde quedó
      setBusqueda('')
      const lista = [...farmacias.filter((f) => f.id !== guardada.id), guardada].sort((a, b) =>
        a.nombre.localeCompare(b.nombre),
      )
      paginacion.irAItem(lista.findIndex((f) => f.id === guardada.id))
    } catch {
      setErrorGuardar('No pudimos guardar la farmacia. Probá de nuevo.')
    }
    setGuardando(false)
  }

  async function confirmarEliminacion() {
    setEliminando(true)
    try {
      await eliminarFarmacia(aEliminar.id)
      setAviso(`Eliminaste ${aEliminar.nombre}.`)
      if (formulario?.id === aEliminar.id) setFormulario(null)
      setAEliminar(null)
    } catch {
      setErrorGuardar('No pudimos eliminar la farmacia. Probá de nuevo.')
      setAEliminar(null)
    }
    setEliminando(false)
  }

  const turnosAEliminar = aEliminar ? turnosDe(aEliminar.id) : 0

  return (
    <div className="admin-pagina">
      <title>Farmacias · Administración · de turno</title>

      <Titular
        antetitulo="Base de datos"
        acciones={
          <Boton icono="mas" onClick={() => abrir({ ...vacia })}>
            Agregar farmacia
          </Boton>
        }
      >
        Farmacias
      </Titular>

      {formulario && (
        <form
          ref={refFormulario}
          className="admin-tarjeta admin-formulario admin-formulario--destacado"
          onSubmit={guardar}
          noValidate
          aria-labelledby="titulo-farmacia"
        >
          <h2 id="titulo-farmacia" className="admin-tarjeta__titulo">
            {editando ? (
              <>
                Editar <em>{farmacias.find((f) => f.id === formulario.id)?.nombre}</em>
              </>
            ) : (
              'Nueva farmacia'
            )}
          </h2>

          <div className="admin-formulario__grilla">
            <Campo
              ref={refPrimerCampo}
              etiqueta="Nombre"
              placeholder="Farmacia del Parque"
              value={formulario.nombre}
              onChange={(e) => cambiar('nombre', e.target.value)}
              error={errores.nombre}
            />
            <Campo
              etiqueta="Dirección"
              placeholder="Av. Soldati 380"
              value={formulario.direccion}
              onChange={(e) => cambiar('direccion', e.target.value)}
              error={errores.direccion}
              autoComplete="off"
            />
            <Campo
              como="select"
              etiqueta="Zona"
              value={formulario.zona}
              onChange={(e) => cambiar('zona', e.target.value)}
              error={errores.zona}
            >
              <option value="">Elegí la zona</option>
              {zonas.map((zona) => (
                <option key={zona.valor} value={zona.valor}>
                  {zona.etiqueta}
                </option>
              ))}
            </Campo>
            <Campo
              etiqueta="Teléfono"
              type="tel"
              inputMode="tel"
              placeholder="0381 555-0103"
              value={formulario.telefono}
              onChange={(e) => cambiar('telefono', e.target.value)}
              error={errores.telefono}
            />
            <Campo
              etiqueta="WhatsApp (opcional)"
              type="tel"
              inputMode="tel"
              placeholder="381 555-0103"
              value={formulario.whatsapp}
              onChange={(e) => cambiar('whatsapp', e.target.value)}
              error={errores.whatsapp}
              ayuda="Si atiende por WhatsApp. Con característica, sin 0 ni 15. Si no tiene, dejalo vacío."
            />
            <Campo
              etiqueta="Horario habitual"
              value={formulario.horarioHabitual}
              onChange={(e) => cambiar('horarioHabitual', e.target.value)}
              ayuda="El de todos los días, sin contar los turnos."
            />
            <Interruptor
              etiqueta="Datos verificados por teléfono"
              marcado={formulario.verificada}
              onCambiar={(valor) => cambiar('verificada', valor)}
              className="admin-formulario__interruptor"
            />
          </div>

          {editando && formulario.direccion !== farmacias.find((f) => f.id === formulario.id)?.direccion && (
            <Aviso tipo="info">Al cambiar la dirección, la farmacia sale del mapa hasta que se ubique de nuevo.</Aviso>
          )}
          {errorGuardar && <Aviso tipo="error">{errorGuardar}</Aviso>}

          <div className="admin-formulario__botones admin-formulario__botones--fila">
            <Boton type="submit" disabled={guardando}>
              {guardando ? 'Guardando…' : 'Guardar'}
            </Boton>
            <Boton variante="secundario" onClick={() => setFormulario(null)}>
              Cancelar
            </Boton>
            {editando && (
              <Boton
                variante="peligro"
                className="admin-formulario__eliminar"
                onClick={() => setAEliminar(farmacias.find((f) => f.id === formulario.id))}
              >
                Eliminar farmacia
              </Boton>
            )}
          </div>
        </form>
      )}

      <section className="admin-tarjeta admin-tarjeta--tabla" aria-labelledby="titulo-farmacias">
        <div className="admin-tarjeta__cabecera">
          <h2 id="titulo-farmacias" className="admin-tarjeta__titulo">
            Todas las farmacias
          </h2>
          <Campo
            etiqueta="Buscar farmacia"
            etiquetaOculta
            type="search"
            placeholder="Buscar por nombre, dirección o zona"
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value)
              paginacion.setPagina(1)
            }}
            className="admin-tarjeta__busqueda"
          />
        </div>

        {filtradas.length ? (
          <>
            <div className="admin-tabla__contenedor">
              <table className="admin-tabla admin-tabla--farmacias">
                <thead>
                  <tr>
                    <th scope="col">Farmacia</th>
                    <th scope="col">Dirección</th>
                    <th scope="col">Teléfono</th>
                    <th scope="col">Horario habitual</th>
                    <th scope="col">Estado</th>
                    <th scope="col">
                      <span className="panel-admin__oculto">Acciones</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginacion.visibles.map((farmacia) => (
                    <tr
                      key={farmacia.id}
                      className={farmacia.id === formulario?.id ? 'admin-tabla__fila--activa' : undefined}
                    >
                      <td className="admin-tabla__fecha">{farmacia.nombre}</td>
                      <td>
                        {farmacia.direccion}, {zonaDe(farmacia.zona).etiqueta}
                      </td>
                      <td className="admin-tabla__horario">{farmacia.telefono}</td>
                      <td>{farmacia.horarioHabitual}</td>
                      <td>
                        <Insignia variante={farmacia.verificada ? 'lima' : 'noche'}>
                          {farmacia.verificada ? 'Verificada' : 'Por verificar'}
                        </Insignia>
                      </td>
                      <td>
                        <div className="admin-tabla__acciones">
                          <button
                            type="button"
                            className="admin-tabla__accion"
                            onClick={() => abrir({ ...vacia, ...farmacia, whatsapp: farmacia.whatsapp ? mostrarWhatsapp(farmacia.whatsapp) : '' })}
                            aria-label={`Editar ${farmacia.nombre}`}
                          >
                            Editar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Paginacion
              {...paginacion}
              onCambiar={paginacion.setPagina}
              nombre="farmacias"
              className="admin-tarjeta__paginacion"
            />
          </>
        ) : (
          <EstadoVacio
            icono="buscar"
            titulo={busqueda ? 'No encontramos esa farmacia' : 'Todavía no hay farmacias'}
            descripcion={busqueda ? 'Probá con otra parte del nombre o la dirección.' : 'Agregá la primera con el botón de arriba.'}
          >
            {busqueda && (
              <Boton variante="secundario" onClick={() => setBusqueda('')}>
                Borrar búsqueda
              </Boton>
            )}
          </EstadoVacio>
        )}
      </section>

      <p className="admin-nota">
        Lo que cambies acá se ve enseguida en el sitio. Marcá “verificados” cuando confirmes por teléfono el horario y la
        dirección.
      </p>

      <Modal
        abierto={aEliminar != null}
        onCerrar={() => !eliminando && setAEliminar(null)}
        titulo={
          <>
            ¿Eliminar <em>{aEliminar?.nombre}</em>?
          </>
        }
        descripcion={
          turnosAEliminar
            ? `También se quitan sus ${turnosAEliminar} ${turnosAEliminar === 1 ? 'turno cargado' : 'turnos cargados'}. No se puede deshacer.`
            : 'No tiene turnos cargados. No se puede deshacer.'
        }
      >
        <div className="admin-formulario__botones admin-formulario__botones--fila">
          <Boton variante="peligro" onClick={confirmarEliminacion} disabled={eliminando}>
            {eliminando ? 'Eliminando…' : 'Sí, eliminar'}
          </Boton>
          <Boton variante="secundario" onClick={() => setAEliminar(null)} disabled={eliminando}>
            Cancelar
          </Boton>
        </div>
      </Modal>

      <AvisoFlotante abierto={Boolean(aviso)} onCerrar={() => setAviso('')}>
        {aviso}
      </AvisoFlotante>
    </div>
  )
}
