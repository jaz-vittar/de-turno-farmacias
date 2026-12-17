import Icono from '../Icono/Icono.jsx'
import './Paginacion.css'

/** Números a mostrar: siempre la primera, la última y las vecinas de la actual; "…" en los huecos. */
function numerosVisibles(pagina, totalPaginas) {
  const numeros = []
  for (let n = 1; n <= totalPaginas; n++) {
    if (n === 1 || n === totalPaginas || Math.abs(n - pagina) <= 1) numeros.push(n)
    else if (numeros.at(-1) !== '…') numeros.push('…')
  }
  return numeros
}

/**
 * Paginación para tablas y listas largas. Usala junto con el hook usePaginacion.
 * nombre: qué se cuenta, en plural (ej: "turnos") para "Mostrando 1–10 de 24 turnos".
 */
export default function Paginacion({ pagina, totalPaginas, total, porPagina, onCambiar, nombre = '', className = '' }) {
  if (!total) return null

  const desde = (pagina - 1) * porPagina + 1
  const hasta = Math.min(pagina * porPagina, total)

  return (
    <nav className={`paginacion ${className}`.trim()} aria-label={`Páginas${nombre ? ` de ${nombre}` : ''}`}>
      <p className="paginacion__resumen">
        Mostrando {desde}–{hasta} de {total} {nombre}
      </p>

      {totalPaginas > 1 && (
        <ul className="paginacion__lista">
          <li>
            <button
              type="button"
              className="paginacion__boton"
              onClick={() => onCambiar(pagina - 1)}
              disabled={pagina === 1}
              aria-label="Página anterior"
            >
              <Icono nombre="chevronIzquierda" tamano={16} />
            </button>
          </li>
          {numerosVisibles(pagina, totalPaginas).map((n, i) =>
            n === '…' ? (
              <li key={`hueco-${i}`} className="paginacion__hueco" aria-hidden="true">
                …
              </li>
            ) : (
              <li key={n}>
                <button
                  type="button"
                  className="paginacion__boton"
                  onClick={() => onCambiar(n)}
                  aria-current={n === pagina ? 'page' : undefined}
                  aria-label={`Página ${n}`}
                >
                  {n}
                </button>
              </li>
            ),
          )}
          <li>
            <button
              type="button"
              className="paginacion__boton"
              onClick={() => onCambiar(pagina + 1)}
              disabled={pagina === totalPaginas}
              aria-label="Página siguiente"
            >
              <Icono nombre="chevronDerecha" tamano={16} />
            </button>
          </li>
        </ul>
      )}
    </nav>
  )
}
