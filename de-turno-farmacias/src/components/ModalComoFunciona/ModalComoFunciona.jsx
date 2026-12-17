import Modal from '../Modal/Modal.jsx'

/** Ventana "Cómo funciona": los tres pasos de la página. */
export default function ModalComoFunciona({ abierto, onCerrar }) {
  return (
    <Modal
      abierto={abierto}
      onCerrar={onCerrar}
      titulo={
        <>
          Cómo <em>funciona</em>
        </>
      }
    >
      <ol className="modal-texto">
        <li>
          <strong>Mirás quién está de turno.</strong> Cargamos el cronograma oficial y te mostramos las farmacias
          ordenadas por cercanía.
        </li>
        <li>
          <strong>Llamás o vas.</strong> Cada farmacia tiene teléfono, WhatsApp y cómo llegar.
        </li>
        <li>
          <strong>Consultás antes de salir.</strong> En la prueba piloto, las farmacias responden si tienen lo que
          buscás.
        </li>
      </ol>
    </Modal>
  )
}
