import Modal from '../Modal/Modal.jsx'

/** Ventana "Aviso legal y privacidad". */
export default function ModalAvisoLegal({ abierto, onCerrar }) {
  return (
    <Modal abierto={abierto} onCerrar={onCerrar} titulo="Aviso legal y privacidad">
      <div className="modal-texto">
        <p>
          <strong>Solo informamos.</strong> De Turno muestra qué farmacias están de turno y, en la prueba piloto, si
          tienen un producto. No vende, no recomienda ni indica tratamientos o dosis.
        </p>
        <p>
          <strong>Tus datos.</strong> No pedimos nombre ni DNI para consultar. Tratamos los datos según la Ley 25.326
          de Protección de Datos Personales.
        </p>
        <p>
          <strong>Turnos.</strong> Salen del cronograma oficial de la provincia. Si es urgente, llamá antes de ir.
        </p>
      </div>
    </Modal>
  )
}
