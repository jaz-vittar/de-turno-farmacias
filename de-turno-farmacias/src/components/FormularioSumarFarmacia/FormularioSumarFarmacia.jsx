import { useState } from 'react'
import { flushSync } from 'react-dom'
import Aviso from '../Aviso/Aviso.jsx'
import Boton from '../Boton/Boton.jsx'
import Campo from '../Campo/Campo.jsx'
import { zonas } from '../../datos/zonas.js'
import { enviarSolicitudFarmacia } from '../../servicios/turnos.js'
import '../FormularioContacto/FormularioContacto.css'

function validar({ nombre, telefono }) {
  const errores = {}
  if (!nombre.trim()) errores.nombre = 'Escribí el nombre de la farmacia.'
  if (telefono.replace(/\D/g, '').length < 7) errores.telefono = 'Escribí un teléfono con característica, ej: 0381 555-0101.'
  return errores
}

/**
 * Formulario "Sumá tu farmacia": nombre, localidad y teléfono.
 * Lo usan la ventana de computadora y la página Más › Sumá tu farmacia del celular.
 * onListo: lo que hace el botón "Listo" después de enviar (ej: cerrar la ventana).
 */
export default function FormularioSumarFarmacia({ onListo, className = '' }) {
  const [nombre, setNombre] = useState('')
  const [zona, setZona] = useState(zonas[0].valor)
  const [telefono, setTelefono] = useState('')
  const [errores, setErrores] = useState({})
  const [estado, setEstado] = useState('editando') // editando | enviando | enviado | error

  async function enviar(evento) {
    evento.preventDefault()
    const nuevosErrores = validar({ nombre, telefono })
    // Se dibujan los errores ya, para poder llevar el cursor al primero
    flushSync(() => setErrores(nuevosErrores))
    if (Object.keys(nuevosErrores).length) {
      evento.currentTarget.querySelector('[aria-invalid="true"]')?.focus()
      return
    }

    setEstado('enviando')
    try {
      await enviarSolicitudFarmacia({ nombre: nombre.trim(), zona, telefono: telefono.trim() })
      setEstado('enviado')
    } catch {
      setEstado('error')
    }
  }

  if (estado === 'enviado') {
    return (
      <div className={`formulario-sumar ${className}`.trim()}>
        <Aviso tipo="exito" titulo="¡Gracias por sumarte!">
          Te vamos a llamar al {telefono} para verificar los datos de {nombre}.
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
    <form className={`formulario-sumar ${className}`.trim()} onSubmit={enviar} noValidate>
      <Campo
        etiqueta="Nombre de la farmacia"
        placeholder="Farmacia…"
        autoComplete="organization"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
        error={errores.nombre}
      />
      <Campo etiqueta="Localidad" como="select" value={zona} onChange={(e) => setZona(e.target.value)}>
        {zonas.map((z) => (
          <option key={z.valor} value={z.valor}>
            {z.nombreCompleto}
          </option>
        ))}
      </Campo>
      <Campo
        etiqueta="Teléfono o WhatsApp de la farmacia"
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
  )
}
