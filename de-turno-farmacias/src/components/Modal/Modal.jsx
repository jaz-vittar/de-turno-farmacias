import { useEffect, useId, useRef } from 'react'
import Icono from '../Icono/Icono.jsx'
import './Modal.css'

/**
 * Ventana modal con el <dialog> nativo: atrapa el foco, cierra con Esc y bloquea el fondo.
 * abierto / onCerrar: lo controla el padre. Se cierra también tocando afuera.
 * titulo admite <em> para la palabra en cursiva.
 */
export default function Modal({ abierto, onCerrar, titulo, descripcion, children, className = '' }) {
  const refDialogo = useRef(null)
  const idTitulo = useId()
  const idDescripcion = useId()

  useEffect(() => {
    const dialogo = refDialogo.current
    if (!dialogo) return
    if (abierto && !dialogo.open) dialogo.showModal()
    if (!abierto && dialogo.open) dialogo.close()
  }, [abierto])

  // El <dialog> no tiene padding: un click directo sobre él es un click en el fondo oscuro
  function alClickear(evento) {
    if (evento.target === refDialogo.current) onCerrar?.()
  }

  return (
    <dialog
      ref={refDialogo}
      className={`modal ${className}`.trim()}
      aria-labelledby={idTitulo}
      aria-describedby={descripcion ? idDescripcion : undefined}
      onClose={() => onCerrar?.()}
      onClick={alClickear}
    >
      <div className="modal__caja">
        <button type="button" className="modal__cerrar" onClick={() => onCerrar?.()} aria-label="Cerrar">
          <Icono nombre="cerrar" tamano={18} />
        </button>
        <h2 id={idTitulo} className="modal__titulo">
          {titulo}
        </h2>
        {descripcion && (
          <p id={idDescripcion} className="modal__descripcion">
            {descripcion}
          </p>
        )}
        <div className="modal__cuerpo">{children}</div>
      </div>
    </dialog>
  )
}
