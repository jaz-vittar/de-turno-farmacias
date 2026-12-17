import './TarjetaDato.css'

/**
 * Dato destacado del panel de administración (ej: "Turnos cargados esta semana · 13").
 * tono: verde | tigre (para lo que hay que atender, ej: días sin turno)
 * texto: el valor es una frase y no un número (ej: "25/12 · Navidad"), se ve más chico.
 */
export default function TarjetaDato({ etiqueta, valor, detalle, tono = 'verde', texto = false, className = '' }) {
  return (
    <div className={`tarjeta-dato ${className}`.trim()}>
      <p className="tarjeta-dato__etiqueta">{etiqueta}</p>
      <p
        className={['tarjeta-dato__valor', `tarjeta-dato__valor--${tono}`, texto && 'tarjeta-dato__valor--texto']
          .filter(Boolean)
          .join(' ')}
      >
        {valor}
      </p>
      {detalle && <p className="tarjeta-dato__detalle">{detalle}</p>}
    </div>
  )
}
