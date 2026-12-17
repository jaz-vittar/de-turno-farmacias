import { useEffect } from 'react'
import Aviso from '../Aviso/Aviso.jsx'
import './AvisoFlotante.css'

/**
 * Aviso que aparece abajo de la pantalla y se va solo.
 * abierto / onCerrar: lo controla el padre.
 * duracion: milisegundos hasta cerrarse (0 = no se cierra solo).
 * accion: nodo opcional a la derecha (ej: botón "Deshacer").
 */
export default function AvisoFlotante({ abierto, onCerrar, tipo = 'exito', duracion = 5000, accion, children }) {
  useEffect(() => {
    if (!abierto || !duracion) return
    const temporizador = setTimeout(() => onCerrar?.(), duracion)
    return () => clearTimeout(temporizador)
  }, [abierto, duracion, onCerrar])

  // El contenedor queda siempre montado para que el lector de pantalla anuncie el aviso al aparecer
  return (
    <div className="aviso-flotante" aria-live="polite">
      {abierto && (
        <Aviso tipo={tipo} rol={null} onCerrar={onCerrar} accion={accion} className="aviso-flotante__aviso">
          {children}
        </Aviso>
      )}
    </div>
  )
}
