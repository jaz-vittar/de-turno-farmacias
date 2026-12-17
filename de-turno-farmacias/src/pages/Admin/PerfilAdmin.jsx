import { useId, useState, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate } from 'react-router'
import { Aviso, AvisoFlotante, Boton, Campo, Insignia, Interruptor, Paginacion } from '../../components'
import { rutas } from '../../datos/navegacion.js'
import usePaginacion from '../../hooks/usePaginacion.js'
import useSesion from '../../hooks/useSesion.js'
import { cambiarContrasena, cerrarSesion } from '../../servicios/auth.js'
import {
  cerrarSesionRemota,
  guardarAvisos,
  guardarDatosPersonales,
  guardarMiembro,
  invitarMiembro,
  leerActividad,
  leerAvisos,
  leerEquipo,
  leerSesiones,
  permisos,
  quitarAcceso,
  restaurarMiembro,
  suscribirEquipo,
} from '../../servicios/perfil.js'
import { iniciales } from '../../utils/admin.js'
import { desdeISO } from '../../utils/fechas.js'

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const formatoMesAnio = new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric' })
const permisoDe = (valor) => permisos.find((p) => p.valor === valor) ?? permisos[1]

/** "Mi perfil": datos propios, contraseña, avisos, sesiones, actividad y equipo. */
export default function PerfilAdmin() {
  const sesion = useSesion()
  const navegar = useNavigate()
  const [aviso, setAviso] = useState(null) // { texto, deshacer? }

  function salir() {
    cerrarSesion()
    navegar(rutas.admin, { replace: true })
  }

  async function deshacer() {
    const accion = aviso?.deshacer
    setAviso(null)
    await accion?.()
  }

  return (
    <div className="admin-pagina perfil">
      <title>Mi perfil · Administración · de turno</title>

      <header className="perfil__cabecera">
        <span className="perfil__avatar" aria-hidden="true">
          {iniciales(sesion.nombre)}
        </span>
        <div className="perfil__presentacion">
          <p className="etiqueta perfil__antetitulo">Mi perfil</p>
          <h1 className="perfil__nombre">{sesion.nombre}</h1>
          <p className="perfil__datos">
            <Insignia variante="nueva">{sesion.cargo ?? permisoDe(sesion.permiso).etiqueta}</Insignia>
            <span>{sesion.email}</span>
            {sesion.desde && <span>· en el equipo desde {formatoMesAnio.format(desdeISO(sesion.desde))}</span>}
          </p>
        </div>
        <Boton variante="peligro" onClick={salir} className="perfil__salir">
          Cerrar sesión
        </Boton>
      </header>

      <div className="perfil__grilla">
        {/* La key reinicia el formulario si cambian los datos guardados */}
        <DatosPersonales key={sesion.email} sesion={sesion} onAviso={setAviso} />
        <Contrasena onAviso={setAviso} />
        <AvisosPorEmail onAviso={setAviso} />
        <SesionesAbiertas onAviso={setAviso} />
        <ActividadReciente />
        <Equipo miEmail={sesion.email} onAviso={setAviso} />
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

function Tarjeta({ titulo, acciones, children, className = '' }) {
  const idTitulo = useId()
  return (
    <section className={`admin-tarjeta perfil__tarjeta ${className}`.trim()} aria-labelledby={idTitulo}>
      <div className="admin-tarjeta__cabecera">
        <h2 id={idTitulo} className="admin-tarjeta__titulo perfil__titulo">
          {titulo}
        </h2>
        {acciones}
      </div>
      {children}
    </section>
  )
}

// ---- Datos personales ----

function DatosPersonales({ sesion, onAviso }) {
  const [datos, setDatos] = useState({ nombre: sesion.nombre, email: sesion.email, telefono: sesion.telefono ?? '' })
  const [errores, setErrores] = useState({})
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  function cambiar(campo, valor) {
    setDatos((actuales) => ({ ...actuales, [campo]: valor }))
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }))
    setError('')
  }

  async function guardar(evento) {
    evento.preventDefault()
    const limpios = { nombre: datos.nombre.trim(), email: datos.email.trim().toLowerCase(), telefono: datos.telefono.trim() }
    const nuevosErrores = {}
    if (!limpios.nombre) nuevosErrores.nombre = 'Escribí tu nombre.'
    if (!EMAIL_VALIDO.test(limpios.email)) nuevosErrores.email = 'Revisá el email: parece que le falta algo.'
    if (limpios.telefono && limpios.telefono.replace(/\D/g, '').length < 7) {
      nuevosErrores.telefono = 'Revisá el teléfono: parece que le faltan números.'
    }
    // Se dibujan los errores ya, para poder llevar el cursor al primero
    flushSync(() => setErrores(nuevosErrores))
    if (Object.keys(nuevosErrores).length) {
      evento.currentTarget.querySelector('[aria-invalid="true"]')?.focus()
      return
    }

    setGuardando(true)
    try {
      await guardarDatosPersonales(sesion.email, limpios)
      onAviso({ texto: 'Guardamos tus datos.' })
    } catch (e) {
      setError(e.message || 'No pudimos guardar tus datos. Probá de nuevo.')
    }
    setGuardando(false)
  }

  return (
    <Tarjeta titulo="Datos personales">
      <form className="perfil__formulario" onSubmit={guardar} noValidate>
        <Campo
          etiqueta="Nombre"
          autoComplete="name"
          value={datos.nombre}
          onChange={(e) => cambiar('nombre', e.target.value)}
          error={errores.nombre}
        />
        <Campo
          etiqueta="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={datos.email}
          onChange={(e) => cambiar('email', e.target.value)}
          error={errores.email}
        />
        <Campo
          etiqueta={
            <>
              Teléfono <span className="campo__opcional">(para avisos urgentes, opcional)</span>
            </>
          }
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="0381 …"
          value={datos.telefono}
          onChange={(e) => cambiar('telefono', e.target.value)}
          error={errores.telefono}
        />
        {error && <Aviso tipo="error">{error}</Aviso>}
        <Boton type="submit" bloque disabled={guardando}>
          {guardando ? 'Guardando…' : 'Guardar cambios'}
        </Boton>
      </form>
    </Tarjeta>
  )
}

// ---- Contraseña ----

const contrasenasVacias = { actual: '', nueva: '', repetida: '' }

function Contrasena({ onAviso }) {
  const [valores, setValores] = useState(contrasenasVacias)
  const [errores, setErrores] = useState({})
  const [enviando, setEnviando] = useState(false)

  function cambiar(campo, valor) {
    setValores((actuales) => ({ ...actuales, [campo]: valor }))
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }))
  }

  async function enviar(evento) {
    evento.preventDefault()
    const formulario = evento.currentTarget
    const nuevosErrores = {}
    if (!valores.actual) nuevosErrores.actual = 'Escribí tu contraseña actual.'
    if (valores.nueva.length < 8) nuevosErrores.nueva = 'Tiene que tener al menos 8 caracteres.'
    else if (valores.nueva === valores.actual) nuevosErrores.nueva = 'Tiene que ser distinta de la actual.'
    if (!nuevosErrores.nueva && valores.repetida !== valores.nueva) nuevosErrores.repetida = 'No coincide con la nueva.'
    // Se dibujan los errores ya, para poder llevar el cursor al primero
    flushSync(() => setErrores(nuevosErrores))
    if (Object.keys(nuevosErrores).length) {
      formulario.querySelector('[aria-invalid="true"]')?.focus()
      return
    }

    setEnviando(true)
    try {
      const respuesta = await cambiarContrasena({ actual: valores.actual, nueva: valores.nueva })
      if (respuesta.ok) {
        setValores(contrasenasVacias)
        onAviso({ texto: 'Cambiaste tu contraseña. Usala la próxima vez que ingreses.' })
      } else {
        setErrores({ actual: 'La contraseña actual no coincide.' })
        formulario.querySelector('input')?.focus()
      }
    } catch {
      setErrores({ actual: 'No pudimos cambiarla. Revisá tu conexión y probá de nuevo.' })
    }
    setEnviando(false)
  }

  return (
    <Tarjeta titulo="Contraseña">
      <form className="perfil__formulario" onSubmit={enviar} noValidate>
        <Campo
          etiqueta="Contraseña actual"
          type="password"
          autoComplete="current-password"
          value={valores.actual}
          onChange={(e) => cambiar('actual', e.target.value)}
          error={errores.actual}
        />
        <Campo
          etiqueta="Nueva contraseña"
          type="password"
          autoComplete="new-password"
          placeholder="Mínimo 8 caracteres"
          value={valores.nueva}
          onChange={(e) => cambiar('nueva', e.target.value)}
          error={errores.nueva}
        />
        <Campo
          etiqueta="Repetí la nueva"
          type="password"
          autoComplete="new-password"
          value={valores.repetida}
          onChange={(e) => cambiar('repetida', e.target.value)}
          error={errores.repetida}
        />
        <Boton type="submit" variante="secundario" bloque disabled={enviando}>
          {enviando ? 'Cambiando…' : 'Cambiar contraseña'}
        </Boton>
      </form>
    </Tarjeta>
  )
}

// ---- Avisos por email ----

const opcionesAvisos = [
  { clave: 'sinTurno', titulo: 'Una zona queda sin turno', detalle: 'Te avisamos con 2 días de anticipación' },
  { clave: 'sumarse', titulo: 'Una farmacia pide sumarse', detalle: 'Para verificarla rápido' },
  { clave: 'resumen', titulo: 'Resumen semanal', detalle: 'Los lunes: consultas y turnos cargados' },
]

function AvisosPorEmail({ onAviso }) {
  const [avisos, setAvisos] = useState(leerAvisos)

  async function alternar(clave, valor) {
    const anteriores = avisos
    const nuevos = { ...avisos, [clave]: valor }
    setAvisos(nuevos) // se ve al instante; si falla, se vuelve atrás
    try {
      await guardarAvisos(nuevos)
    } catch {
      setAvisos(anteriores)
      onAviso({ texto: 'No pudimos guardar el cambio. Probá de nuevo.' })
    }
  }

  return (
    <Tarjeta titulo="Avisos por email">
      <ul className="perfil__lista">
        {opcionesAvisos.map((opcion) => (
          <li key={opcion.clave}>
            <Interruptor
              className="perfil__interruptor"
              marcado={avisos[opcion.clave]}
              onCambiar={(valor) => alternar(opcion.clave, valor)}
              etiqueta={
                <span className="perfil__item-textos">
                  <span className="perfil__item-titulo">{opcion.titulo}</span>
                  <span className="perfil__item-detalle">{opcion.detalle}</span>
                </span>
              }
            />
          </li>
        ))}
      </ul>
    </Tarjeta>
  )
}

// ---- Sesiones abiertas ----

function SesionesAbiertas({ onAviso }) {
  const [sesiones, setSesiones] = useState(leerSesiones)
  const [cerrando, setCerrando] = useState(null)

  async function cerrar(sesion) {
    setCerrando(sesion.id)
    try {
      setSesiones(await cerrarSesionRemota(sesion.id))
      onAviso({ texto: `Cerramos la sesión de ${sesion.dispositivo}.` })
    } catch {
      onAviso({ texto: 'No pudimos cerrar esa sesión. Probá de nuevo.' })
    }
    setCerrando(null)
  }

  return (
    <Tarjeta titulo="Sesiones abiertas">
      <ul className="perfil__lista perfil__lista--separada">
        {sesiones.map((sesion) => (
          <li key={sesion.id} className="perfil__fila">
            <span className="perfil__item-textos">
              <span className="perfil__item-titulo">{sesion.dispositivo}</span>
              <span className="perfil__item-detalle">
                {sesion.lugar} · {sesion.cuando}
              </span>
            </span>
            {sesion.actual ? (
              <span className="perfil__esta-sesion">Esta sesión</span>
            ) : (
              <Boton variante="secundario" tamano="chico" onClick={() => cerrar(sesion)} disabled={cerrando === sesion.id}>
                {cerrando === sesion.id ? 'Cerrando…' : 'Cerrar'}
              </Boton>
            )}
          </li>
        ))}
      </ul>
      <p className="perfil__nota">¿No reconocés una sesión? Cerrala y cambiá tu contraseña.</p>
    </Tarjeta>
  )
}

// ---- Actividad reciente ----

function ActividadReciente() {
  const actividad = leerActividad()
  return (
    <Tarjeta titulo="Tu actividad reciente">
      <ol className="perfil__actividad">
        {actividad.map((item) => (
          <li key={item.id} className={item.seguridad ? 'perfil__actividad-item--seguridad' : undefined}>
            <span className="perfil__item-titulo">{item.texto}</span>
            <span className="perfil__item-detalle">{item.cuando}</span>
          </li>
        ))}
      </ol>
    </Tarjeta>
  )
}

// ---- Equipo y permisos ----

const estados = [
  { valor: 'activo', etiqueta: 'Activo' },
  { valor: 'suspendido', etiqueta: 'Suspendido' },
]

function detalleMiembro(miembro, esVos) {
  if (esVos) return 'Vos'
  if (miembro.estado === 'invitado') return 'Invitación enviada · pendiente'
  if (miembro.estado === 'suspendido') return 'Suspendido · no puede ingresar'
  if (miembro.permiso === 'farmacia') return 'Activo · sin acceso al panel'
  return `Activo · último ingreso ${miembro.ultimoIngreso ?? 'sin datos'}`
}

function Equipo({ miEmail, onAviso }) {
  const equipo = useSyncExternalStore(suscribirEquipo, leerEquipo, leerEquipo)
  const paginacion = usePaginacion(equipo, 5)
  const [invitando, setInvitando] = useState(false)
  const [editando, setEditando] = useState(null) // email de quien se edita

  function abrirInvitacion() {
    setEditando(null)
    setInvitando((actual) => !actual)
  }

  function abrirEdicion(email) {
    setInvitando(false)
    setEditando(email)
  }

  async function quitar(miembro) {
    const { quitado, indice } = await quitarAcceso(miembro.email)
    setEditando(null)
    onAviso({ texto: `Quitaste el acceso de ${miembro.email}.`, deshacer: () => restaurarMiembro(quitado, indice) })
  }

  return (
    <Tarjeta
      titulo="Equipo y permisos"
      className="perfil__equipo"
      acciones={
        <Boton tamano="chico" icono={invitando ? undefined : 'mas'} onClick={abrirInvitacion} aria-expanded={invitando}>
          {invitando ? 'Cancelar' : 'Invitar'}
        </Boton>
      }
    >
      {invitando && (
        <FormularioInvitacion
          onListo={(email) => {
            setInvitando(false)
            paginacion.irAItem(leerEquipo().findIndex((m) => m.email === email))
            onAviso({ texto: `Le mandamos la invitación a ${email}.` })
          }}
        />
      )}

      <ul className="perfil__lista perfil__lista--separada">
        {paginacion.visibles.map((miembro) => {
          const esVos = miembro.email === miEmail
          const permiso = permisoDe(miembro.permiso)
          const enEdicion = editando === miembro.email
          return (
            <li key={miembro.email} className="perfil__miembro">
              <div className="perfil__fila">
                <span className="perfil__item-textos">
                  <span className="perfil__item-titulo perfil__email">{miembro.email}</span>
                  <span className="perfil__item-detalle">{detalleMiembro(miembro, esVos)}</span>
                </span>
                <span className="perfil__miembro-acciones">
                  <Insignia variante={permiso.insignia}>{permiso.etiqueta}</Insignia>
                  {!enEdicion && (
                    <Boton
                      variante="secundario"
                      tamano="chico"
                      onClick={() => abrirEdicion(miembro.email)}
                      aria-label={`Editar ${miembro.email}`}
                    >
                      Editar
                    </Boton>
                  )}
                </span>
              </div>

              {enEdicion && (
                <FormularioMiembro
                  miembro={miembro}
                  esVos={esVos}
                  onCancelar={() => setEditando(null)}
                  onGuardado={() => {
                    setEditando(null)
                    onAviso({ texto: 'Guardamos los cambios.' })
                  }}
                  onQuitar={() => quitar(miembro)}
                />
              )}
            </li>
          )
        })}
      </ul>

      {paginacion.totalPaginas > 1 && (
        <Paginacion {...paginacion} onCambiar={paginacion.setPagina} nombre="personas" />
      )}
    </Tarjeta>
  )
}

function FormularioInvitacion({ onListo }) {
  const [email, setEmail] = useState('')
  const [permiso, setPermiso] = useState('carga')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(evento) {
    evento.preventDefault()
    const limpio = email.trim().toLowerCase()
    if (!EMAIL_VALIDO.test(limpio)) {
      setError(limpio ? 'Revisá el email: parece que le falta algo.' : 'Escribí el email de la persona.')
      evento.currentTarget.querySelector('input')?.focus()
      return
    }
    setEnviando(true)
    try {
      await invitarMiembro({ email: limpio, permiso })
      onListo(limpio)
    } catch (e) {
      setError(e.message || 'No pudimos mandar la invitación. Probá de nuevo.')
      setEnviando(false)
    }
  }

  return (
    <form className="perfil__panel" onSubmit={enviar} noValidate>
      <Campo
        etiqueta="Email de la persona"
        etiquetaOculta
        type="email"
        inputMode="email"
        placeholder="email@ejemplo.com"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value)
          setError('')
        }}
        error={error}
        autoFocus
      />
      <Campo como="select" etiqueta="Permiso" etiquetaOculta value={permiso} onChange={(e) => setPermiso(e.target.value)}>
        {permisos.map((p) => (
          <option key={p.valor} value={p.valor}>
            {p.etiqueta}
          </option>
        ))}
      </Campo>
      <Boton type="submit" bloque disabled={enviando}>
        {enviando ? 'Enviando…' : 'Enviar invitación'}
      </Boton>
    </form>
  )
}

function FormularioMiembro({ miembro, esVos, onCancelar, onGuardado, onQuitar }) {
  const [datos, setDatos] = useState({ email: miembro.email, permiso: miembro.permiso, estado: miembro.estado })
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  function cambiar(campo, valor) {
    setDatos((actuales) => ({ ...actuales, [campo]: valor }))
    setError('')
  }

  async function guardar(evento) {
    evento.preventDefault()
    const email = datos.email.trim().toLowerCase()
    if (!EMAIL_VALIDO.test(email)) {
      setError('Revisá el email: parece que le falta algo.')
      return
    }
    setGuardando(true)
    try {
      await guardarMiembro(miembro.email, { ...datos, email })
      onGuardado()
    } catch (e) {
      setError(e.message || 'No pudimos guardar los cambios. Probá de nuevo.')
      setGuardando(false)
    }
  }

  const opcionesEstado =
    miembro.estado === 'invitado' ? [{ valor: 'invitado', etiqueta: 'Invitación pendiente' }, ...estados] : estados

  return (
    <form className="perfil__panel" onSubmit={guardar} noValidate>
      <Campo
        etiqueta="Email"
        type="email"
        inputMode="email"
        value={datos.email}
        onChange={(e) => cambiar('email', e.target.value)}
        error={error}
        disabled={esVos}
        ayuda={esVos ? 'Tu email lo cambiás en Datos personales.' : undefined}
        autoFocus={!esVos}
      />
      <Campo
        como="select"
        etiqueta="Permiso"
        value={datos.permiso}
        onChange={(e) => cambiar('permiso', e.target.value)}
        disabled={esVos}
        ayuda={esVos ? 'Tu propio permiso lo cambia otra persona de Administración.' : undefined}
      >
        {permisos.map((p) => (
          <option key={p.valor} value={p.valor}>
            {p.etiqueta}
          </option>
        ))}
      </Campo>
      <Campo
        como="select"
        etiqueta="Estado"
        value={datos.estado}
        onChange={(e) => cambiar('estado', e.target.value)}
        disabled={esVos}
      >
        {opcionesEstado.map((e) => (
          <option key={e.valor} value={e.valor}>
            {e.etiqueta}
          </option>
        ))}
      </Campo>
      <div className="perfil__panel-botones">
        <Boton type="submit" disabled={guardando || esVos}>
          {guardando ? 'Guardando…' : 'Guardar'}
        </Boton>
        <Boton variante="secundario" onClick={onCancelar}>
          Cancelar
        </Boton>
        {!esVos && (
          <Boton variante="peligro" onClick={onQuitar} className="perfil__quitar">
            Quitar acceso
          </Boton>
        )}
      </div>
    </form>
  )
}
