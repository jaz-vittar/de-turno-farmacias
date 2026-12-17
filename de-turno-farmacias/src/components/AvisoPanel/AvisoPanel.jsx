import './AvisoPanel.css'

/**
 * Tarjeta de aviso del panel de administración (ej: "No pudimos leer el PDF").
 * tono: neutro | error  (error pinta el título en naranja oscuro)
 * accion: nodo opcional abajo (ej: un <Boton>)
 */
export default function AvisoPanel({ titulo, children, tono = 'neutro', accion, className = '' }) {
  return (
    <div className={`aviso-panel aviso-panel--${tono} ${className}`.trim()}>
      <p className="aviso-panel__titulo">{titulo}</p>
      {children && <div className="aviso-panel__texto">{children}</div>}
      {accion && <div className="aviso-panel__accion">{accion}</div>}
    </div>
  )
}
