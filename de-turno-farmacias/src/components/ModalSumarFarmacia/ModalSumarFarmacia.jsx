import { useState } from 'react'
import Aviso from '../Aviso/Aviso.jsx'
import Boton from '../Boton/Boton.jsx'
import Campo from '../Campo/Campo.jsx'
import Modal from '../Modal/Modal.jsx'
import { enviarSolicitudFarmacia } from '../../servicios/turnos.js'
import './ModalSumarFarmacia.css'

function validar({ nombre, telefono }) {
  const errores = {}
  if (!nombre.trim()) errores.nombre = 'Escribí el nombre de la farmacia.'
  if (telefono.replace(/\D/g, '').length < 7) errores.telefono = 'Escribí un teléfono con característica, ej: 0381 555-0101.'
  return errores
}

/** "Sumá tu farmacia": pide nombre y teléfono. Montalo con una `key` distinta al abrir para que arranque vacío. */
export default function ModalSumarFarmacia({ abierto, onCerrar }) {
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [errores, setErrores] = useState({})
  const [estado, setEstado] = useState('editando') // editando | enviando | enviado | error

  async function enviar(evento) {
    evento.preventDefault()
    const nuevosErrores = validar({ nombre, telefono })
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length) {
      evento.currentTarget.querySelector('[aria-invalid="true"]')?.focus()
      return
    }

    setEstado('enviando')
    try {
      await enviarSolicitudFarmacia({ nombre: nombre.trim(), telefono: telefono.trim() })
      setEstado('enviado')
    } catch {
      setEstado('error')
    }
  }

  return (
    <Modal
      abierto={abierto}
      onCerrar={onCerrar}
      titulo={
        <>
          Sumá tu <em>farmacia</em>
        </>
      }
      descripcion="Gratis durante la prueba piloto. Te llamamos para verificar los datos."
    >
      {estado === 'enviado' ? (
        <div className="modal-sumar">
          <Aviso tipo="exito" titulo="¡Gracias por sumarte!">
            Te vamos a llamar al {telefono} para verificar los datos de {nombre}.
          </Aviso>
          <Boton bloque onClick={onCerrar}>
            Listo
          </Boton>
        </div>
      ) : (
        <form className="modal-sumar" onSubmit={enviar} noValidate>
          <Campo
            etiqueta="Nombre de la farmacia"
            placeholder="Farmacia…"
            autoComplete="organization"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            error={errores.nombre}
          />
          <Campo
            etiqueta="Teléfono o WhatsApp"
            type="tel"
            inputMode="tel"
            placeholder="0381 …"
            autoComplete="tel"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            error={errores.telefono}
          />
          {estado === 'error' && (
            <Aviso tipo="error">No pudimos enviar tus datos. Revisá tu conexión e intentá de nuevo.</Aviso>
          )}
          <Boton type="submit" bloque disabled={estado === 'enviando'}>
            {estado === 'enviando' ? 'Enviando…' : 'Quiero sumarme'}
          </Boton>
        </form>
      )}
    </Modal>
  )
}
