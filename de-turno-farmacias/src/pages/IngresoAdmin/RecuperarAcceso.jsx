import { useState } from 'react'
import { flushSync } from 'react-dom'
import { Link, useLocation } from 'react-router'
import { Aviso, Boton, Campo } from '../../components'
import { rutas } from '../../datos/navegacion.js'
import { pedirRecuperacion } from '../../servicios/auth.js'
import MarcoAdmin from './MarcoAdmin.jsx'

/** "Recuperar acceso": manda un link para crear una contraseña nueva. */
export default function RecuperarAcceso() {
  const { state } = useLocation()
  const [email, setEmail] = useState(() => (typeof state?.email === 'string' ? state.email : ''))
  const [error, setError] = useState('')
  const [estado, setEstado] = useState('editando') // editando | enviando | enviado | error

  async function enviar(evento) {
    evento.preventDefault()
    const limpio = email.trim()
    if (!limpio) {
      flushSync(() => setError('Escribí tu email del equipo.'))
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio)) {
      flushSync(() => setError('Revisá el email: parece que le falta algo.'))
    } else {
      setError('')
      setEstado('enviando')
      try {
        await pedirRecuperacion({ email: limpio })
        setEstado('enviado')
      } catch {
        setEstado('error')
      }
      return
    }
    evento.currentTarget.querySelector('[aria-invalid="true"]')?.focus()
  }

  return (
    <MarcoAdmin
      titulo="Recuperar acceso"
      subtitulo="Te mandamos un link para crear una contraseña nueva. Vence en 30 minutos."
      tituloPestana="Recuperar acceso"
    >
      {estado === 'enviado' ? (
        <div className="ingreso-admin__formulario">
          {/* Mismo mensaje exista o no la cuenta: no revela qué emails son del equipo */}
          <Aviso tipo="exito" titulo="Revisá tu correo">
            Si {email.trim().toLowerCase()} es del equipo, te llegó un link para crear una contraseña nueva. Mirá
            también en spam.
          </Aviso>
          <Boton ruta={rutas.admin} bloque>
            Volver a ingresar
          </Boton>
        </div>
      ) : (
        <form className="ingreso-admin__formulario" onSubmit={enviar} noValidate>
          <Campo
            etiqueta="Email del equipo"
            type="email"
            inputMode="email"
            autoComplete="username"
            placeholder="nombre@ejemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
          />
          {estado === 'error' && (
            <Aviso tipo="error">No pudimos mandar el link. Revisá tu conexión e intentá de nuevo.</Aviso>
          )}
          <Boton type="submit" bloque disabled={estado === 'enviando'}>
            {estado === 'enviando' ? 'Enviando…' : 'Enviar link'}
          </Boton>
          <Link to={rutas.admin} className="ingreso-admin__enlace ingreso-admin__enlace--centrado">
            Volver a ingresar
          </Link>
        </form>
      )}
    </MarcoAdmin>
  )
}
