import './ChipsFiltro.css'

/**
 * Grupo de chips de una sola opción (ej: zonas).
 * opciones: ['Capital', ...] o [{ valor: 'capital', etiqueta: 'Capital' }, ...]
 * envolver: los chips bajan de línea en vez de hacer scroll horizontal (ej: dentro de una tarjeta)
 */
export default function ChipsFiltro({
  opciones,
  valor,
  onCambiar,
  etiqueta = 'Filtrar',
  envolver = false,
  className = '',
}) {
  const clases = ['chips-filtro', envolver && 'chips-filtro--envolver', className].filter(Boolean).join(' ')

  return (
    <div className={clases} role="group" aria-label={etiqueta}>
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
