import './ChipsFiltro.css'

/**
 * Grupo de chips de una sola opción (ej: zonas).
 * opciones: ['Capital', ...] o [{ valor: 'capital', etiqueta: 'Capital' }, ...]
 */
export default function ChipsFiltro({ opciones, valor, onCambiar, etiqueta = 'Filtrar', className = '' }) {
  return (
    <div className={`chips-filtro ${className}`.trim()} role="group" aria-label={etiqueta}>
      {opciones.map((opcion) => {
        const { valor: valorOpcion, etiqueta: texto } =
          typeof opcion === 'string' ? { valor: opcion, etiqueta: opcion } : opcion
        const activo = valorOpcion === valor

        return (
          <button
            key={valorOpcion}
            type="button"
            className={`chips-filtro__chip${activo ? ' chips-filtro__chip--activo' : ''}`}
            aria-pressed={activo}
            onClick={() => onCambiar?.(valorOpcion)}
          >
            {texto}
          </button>
        )
      })}
    </div>
  )
}
