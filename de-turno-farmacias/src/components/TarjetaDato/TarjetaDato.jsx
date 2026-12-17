import './TarjetaDato.css'

/** Número destacado para el panel de administración (ej: "Turnos cargados este mes"). */
export default function TarjetaDato({ etiqueta, valor, detalle, className = '' }) {
  return (
    <div className={`tarjeta-dato ${className}`.trim()}>
      <p className="etiqueta tarjeta-dato__etiqueta">{etiqueta}</p>
      <p className="tarjeta-dato__valor">{valor}</p>
      {detalle && <p className="tarjeta-dato__detalle">{detalle}</p>}
    </div>
  )
}
