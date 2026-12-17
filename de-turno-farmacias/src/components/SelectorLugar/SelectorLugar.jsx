import Icono from '../Icono/Icono.jsx'
import './SelectorLugar.css'

/**
 * Botón redondeado "📍 Centro ⌄" del encabezado en el celular.
 * Por dentro es un <select> nativo (transparente encima): en el celular abre la lista del sistema.
 * opciones: [{ valor, etiqueta }]  ·  texto: lo que se ve (ej: "Centro")
 */
export default function SelectorLugar({ opciones, valor, texto, onCambiar, etiqueta = 'Buscar cerca de', className = '' }) {
  return (
    <span className={`selector-lugar ${className}`.trim()}>
      <Icono nombre="ubicacion" tamano={18} className="selector-lugar__icono" />
      <span className="selector-lugar__texto" aria-hidden="true">
        {texto}
      </span>
      <Icono nombre="chevronAbajo" tamano={16} />
      <select
        className="selector-lugar__select"
        aria-label={etiqueta}
        value={valor}
        onChange={(e) => onCambiar(e.target.value)}
      >
        {opciones.map((opcion) => (
          <option key={opcion.valor} value={opcion.valor}>
            {opcion.etiqueta}
          </option>
        ))}
      </select>
    </span>
  )
}
