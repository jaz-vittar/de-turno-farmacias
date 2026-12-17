import { useState } from 'react'
import { flushSync } from 'react-dom'
import Aviso from '../Aviso/Aviso.jsx'
import Boton from '../Boton/Boton.jsx'
import Campo from '../Campo/Campo.jsx'
import { enviarMensajeContacto } from '../../servicios/contacto.js'
import './FormularioContacto.css'

const motivosContacto = [
  { valor: 'dato', etiqueta: 'Un dato está mal' },
  { valor: 'sugerencia', etiqueta: 'Sugerencia' },
  { valor: 'consulta', etiqueta: 'Tengo una consulta' },
  { valor: 'farmacia', etiqueta: 'Soy de una farmacia' },
  { valor: 'otro', etiqueta: 'Otra cosa' },
]

function validar({ mensaje, email }) {
  const errores = {}
  if (!mensaje.trim()) errores.mensaje = 'Contanos qué pasó o qué necesitás.'
  if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errores.email = 'Revisá el email: parece que le falta algo.'
  }
  return errores
}

/**
 * Formulario "Escribinos" (contacto y reportar un dato incorrecto).
 * Lo usan la ventana de computadora y la página Más › Contacto del celular.
 * motivoInicial / mensajeInicial: para arrancar ya completado (ej: "Hay un dato incorrecto en: ").
 * onListo: lo que hace el botón "Listo" después de enviar (ej: cerrar la ventana).
 */
export default function FormularioContacto({ motivoInicial = 'dato', mensajeInicial = '', onListo, className = '' }) {
  const [motivo, setMotivo] = useState(motivoInicial)
  const [mensaje, setMensaje] = useState(mensajeInicial)
  const [email, setEmail] = useState('')
  const [errores, setErrores] = useState({})
  const [estado, setEstado] = useState('editando') // editando | enviando | enviado | error

  async function enviar(evento) {
    evento.preventDefault()
    const nuevosErrores = validar({ mensaje, email })
    // Se dibujan los errores ya, para poder llevar el cursor al primero
    flushSync(() => setErrores(nuevosErrores))
    if (Object.keys(nuevosErrores).length) {
      evento.currentTarget.querySelector('[aria-invalid="true"]')?.focus()
      return
    }

    setEstado('enviando')
    try {
      await enviarMensajeContacto({ motivo, mensaje: mensaje.trim(), email: email.trim() || null })
      setEstado('enviado')
    } catch {
      setEstado('error')
    }
  }

  if (estado === 'enviado') {
    return (
      <div className={`formulario-contacto ${className}`.trim()}>
        <Aviso tipo="exito" titulo="¡Gracias por escribirnos!">
          {email.trim() ? `Lo leemos y te respondemos a ${email.trim()}.` : 'Lo leemos y lo tenemos en cuenta.'}
        </Aviso>
        {onListo && (
          <Boton bloque onClick={onListo}>
            Listo
          </Boton>
        )}
      </div>
    )
  }

  return (
    <form className={`formulario-contacto ${className}`.trim()} onSubmit={enviar} noValidate>
      <Campo etiqueta="Motivo" como="select" value={motivo} onChange={(e) => setMotivo(e.target.value)}>
        {motivosContacto.map((m) => (
          <option key={m.valor} value={m.valor}>
            {m.etiqueta}
          </option>
        ))}
      </Campo>
      <Campo
        etiqueta="Mensaje"
        como="textarea"
        rows={4}
        placeholder="Contanos…"
        value={mensaje}
        onChange={(e) => setMensaje(e.target.value)}
        error={errores.mensaje}
      />
      <Campo
        etiqueta={
          <>
            Email <span className="campo__opcional">(opcional, para responderte)</span>
          </>
        }
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="nombre@correo.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errores.email}
      />
      {estado === 'error' && (
        <Aviso tipo="error">No pudimos enviar tu mensaje. Revisá tu conexión e intentá de nuevo.</Aviso>
      )}
      <Boton type="submit" bloque disabled={estado === 'enviando'}>
        {estado === 'enviando' ? 'Enviando…' : 'Enviar mensaje'}
      </Boton>
    </form>
  )
}
