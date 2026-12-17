import { useState } from 'react'
import { Link } from 'react-router'
import { Aviso, Boton, Campo } from '../../components'
import { rutas } from '../../datos/navegacion.js'
import { iniciarSesion } from '../../servicios/auth.js'
import MarcoAdmin from './MarcoAdmin.jsx'

function validar({ email, contrasena }) {
  const errores = {}
  if (!email.trim()) errores.email = 'Escribí tu email.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errores.email = 'Revisá el email: parece que le falta algo.'
  if (!contrasena) errores.contrasena = 'Escribí tu contraseña.'
  return errores
}

const mensajesError = {
  credenciales: { tipo: 'error', texto: 'El email o la contraseña no coinciden. Revisalos y probá de nuevo.' },
  'sin-permiso': {
    tipo: 'atencion',
    texto: 'Tu cuenta no tiene permiso para el panel de administración. Pedíselo a quien administra De Turno.',
  },
  red: { tipo: 'error', texto: 'No pudimos conectarnos. Revisá tu conexión e intentá de nuevo.' },
}

/** Ingreso al panel de administración (solo para el equipo de De Turno). Va sin encabezado ni pie. */
export default function IngresoAdmin() {
  const [email, setEmail] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [mostrarContrasena, setMostrarContrasena] = useState(false)
  const [recordar, setRecordar] = useState(true)
  const [errores, setErrores] = useState({})
  const [estado, setEstado] = useState('editando') // editando | enviando | ingresado
  const [problema, setProblema] = useState(null) // credenciales | sin-permiso | red

  async function ingresar(evento) {
    evento.preventDefault()
    setProblema(null)
    const nuevosErrores = validar({ email, contrasena })
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length) {
      evento.currentTarget.querySelector('[aria-invalid="true"]')?.focus()
      return
    }

    setEstado('enviando')
    try {
      const respuesta = await iniciarSesion({ email, contrasena, recordar })
      if (respuesta.ok) {
        // TODO: cuando exista el panel, redirigir ahí (ej: navigate('/admin/panel'))
        setEstado('ingresado')
        return
      }
      setProblema(respuesta.motivo)
    } catch {
      setProblema('red')
    }
    setEstado('editando')
  }

  if (estado === 'ingresado') {
    return (
      <MarcoAdmin titulo="Ingresá" tituloPestana="Ingreso administradores">
        <div className="ingreso-admin__formulario">
          <Aviso tipo="exito" titulo="¡Ingresaste!">
            Entraste como {email.trim().toLowerCase()}. El panel para cargar turnos llega en la próxima etapa.
          </Aviso>
          <Boton ruta={rutas.hoy} bloque>
            Volver al sitio
          </Boton>
        </div>
      </MarcoAdmin>
    )
  }

  return (
    <MarcoAdmin
      titulo="Ingresá"
      subtitulo="Con tu email del equipo y tu contraseña."
      tituloPestana="Ingreso administradores"
    >
      <form className="ingreso-admin__formulario" onSubmit={ingresar} noValidate>
        <Campo
          etiqueta="Email"
          type="email"
          inputMode="email"
          autoComplete="username"
          placeholder="nombre@ejemplo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errores.email}
        />
        <Campo
          etiqueta="Contraseña"
          type={mostrarContrasena ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="••••••••"
          value={contrasena}
          onChange={(e) => setContrasena(e.target.value)}
          error={errores.contrasena}
          adorno={
            <button
              type="button"
              className="ingreso-admin__mostrar"
              aria-pressed={mostrarContrasena}
              aria-label={mostrarContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              onClick={() => setMostrarContrasena((v) => !v)}
            >
              {mostrarContrasena ? 'Ocultar' : 'Mostrar'}
            </button>
          }
        />

        <div className="ingreso-admin__opciones">
          <label className="ingreso-admin__recordar">
            <input type="checkbox" checked={recordar} onChange={(e) => setRecordar(e.target.checked)} />
            Recordarme en este equipo
          </label>
          {/* Pasa el email escrito para no tener que escribirlo de nuevo */}
          <Link to={rutas.recuperarAcceso} state={{ email }} className="ingreso-admin__enlace">
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        {problema && <Aviso tipo={mensajesError[problema].tipo}>{mensajesError[problema].texto}</Aviso>}

        <Boton type="submit" bloque disabled={estado === 'enviando'}>
          {estado === 'enviando' ? 'Ingresando…' : 'Ingresar'}
        </Boton>
      </form>
    </MarcoAdmin>
  )
}
