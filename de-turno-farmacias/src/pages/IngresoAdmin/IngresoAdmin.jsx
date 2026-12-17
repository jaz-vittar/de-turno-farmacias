import { useState } from 'react'
import { flushSync } from 'react-dom'
import { Link, Navigate, useNavigate } from 'react-router'
import { Aviso, Boton, Campo } from '../../components'
import { rutas } from '../../datos/navegacion.js'
import useSesion from '../../hooks/useSesion.js'
import { guardarSesion, iniciarSesion } from '../../servicios/auth.js'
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
  const sesion = useSesion()
  const navegar = useNavigate()
  const [email, setEmail] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [mostrarContrasena, setMostrarContrasena] = useState(false)
  const [recordar, setRecordar] = useState(true)
  const [errores, setErrores] = useState({})
  const [estado, setEstado] = useState('editando') // editando | enviando
  const [problema, setProblema] = useState(null) // credenciales | sin-permiso | red

  async function ingresar(evento) {
    evento.preventDefault()
    setProblema(null)
    const nuevosErrores = validar({ email, contrasena })
    // Se dibujan los errores ya, para poder llevar el cursor al primero
    flushSync(() => setErrores(nuevosErrores))
    if (Object.keys(nuevosErrores).length) {
      evento.currentTarget.querySelector('[aria-invalid="true"]')?.focus()
      return
    }

    setEstado('enviando')
    try {
      const respuesta = await iniciarSesion({ email, contrasena, recordar })
      if (respuesta.ok) {
        guardarSesion(respuesta.usuario, recordar)
        navegar(rutas.adminTurnos, { replace: true })
        return
      }
      setProblema(respuesta.motivo)
    } catch {
      setProblema('red')
    }
    setEstado('editando')
  }

  // Si ya tiene la sesión iniciada, directo al panel
  if (sesion && estado !== 'enviando') return <Navigate to={rutas.adminTurnos} replace />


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
