import './Interruptor.css'

/** Toggle on/off, ej: "Solo abiertas ahora". Usa un checkbox nativo por accesibilidad. */
export default function Interruptor({ marcado, onCambiar, etiqueta, deshabilitado = false, className = '' }) {
  return (
    <label className={`interruptor ${className}`.trim()}>
      <span className="interruptor__etiqueta">{etiqueta}</span>
      <input
        type="checkbox"
        role="switch"
        className="interruptor__input"
        checked={marcado}
        disabled={deshabilitado}
        onChange={(e) => onCambiar?.(e.target.checked)}
      />
      <span className="interruptor__pista" aria-hidden="true">
        <span className="interruptor__perilla" />
      </span>
    </label>
  )
}
