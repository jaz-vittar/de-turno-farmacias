import FormularioContacto from '../FormularioContacto/FormularioContacto.jsx'
import Modal from '../Modal/Modal.jsx'

/**
 * Ventana "Escribinos" (contacto y reportar un dato incorrecto).
 * motivoInicial / mensajeInicial: para abrirla ya completada (ej: "Hay un dato incorrecto en: ").
 * Montala con una `key` distinta al abrir para que arranque de cero.
 */
export default function ModalContacto({ abierto, onCerrar, motivoInicial = 'dato', mensajeInicial = '' }) {
  return (
    <Modal abierto={abierto} onCerrar={onCerrar} titulo="Escribinos">
      <FormularioContacto motivoInicial={motivoInicial} mensajeInicial={mensajeInicial} onListo={onCerrar} />
    </Modal>
  )
}
