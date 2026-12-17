import { useState } from 'react'
import Aviso from '../Aviso/Aviso.jsx'
import Boton from '../Boton/Boton.jsx'
import Campo from '../Campo/Campo.jsx'
import Modal from '../Modal/Modal.jsx'
import { enviarMensajeContacto } from '../../servicios/contacto.js'
import './ModalContacto.css'

const motivosContacto = [
  { valor: 'dato', etiqueta: 'Un dato está mal' },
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
 * Ventana "Escribinos" (contacto y reportar un dato incorrecto).
 * motivoInicial / mensajeInicial: para abrirla ya completada (ej: "Hay un dato incorrecto en: ").
 * Montala con una `key` distinta al abrir para que arranque de cero.
 */
export default function ModalContacto({ abierto, onCerrar, motivoInicial = 'dato', mensajeInicial = '' }) {
  const [motivo, setMotivo] = useState(motivoInicial)
  const [mensaje, setMensaje] = useState(mensajeInicial)
  const [email, setEmail] = useState('')
  const [errores, setErrores] = useState({})
  const [estado, setEstado] = useState('editando') // editando | enviando | enviado | error

  async function enviar(evento) {
    evento.preventDefault()
    const nuevosErrores = validar({ mensaje, email })
    setErrores(nuevosErrores)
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

  return (
    <Modal abierto={abierto} onCerrar={onCerrar} titulo="Escribinos">
      {estado === 'enviado' ? (
        <div className="modal-contacto">
          <Aviso tipo="exito" titulo="¡Gracias por escribirnos!">
            {email.trim() ? `Lo leemos y te respondemos a ${email.trim()}.` : 'Lo leemos y lo tenemos en cuenta.'}
          </Aviso>
          <Boton bloque onClick={onCerrar}>
            Listo
          </Boton>
        </div>
      ) : (
        <form className="modal-contacto" onSubmit={enviar} noValidate>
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
                Email <span className="campo__opcional">(opcional)</span>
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
      )}
    </Modal>
  )
}
