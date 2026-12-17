import FormularioSumarFarmacia from '../FormularioSumarFarmacia/FormularioSumarFarmacia.jsx'
import Modal from '../Modal/Modal.jsx'

/** Ventana "Sumá tu farmacia". Montala con una `key` distinta al abrir para que arranque vacía. */
export default function ModalSumarFarmacia({ abierto, onCerrar }) {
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
      <FormularioSumarFarmacia onListo={onCerrar} />
    </Modal>
  )
}
