import { useState } from 'react'

/**
 * Parte una lista en páginas.
 * Devuelve { visibles, pagina, totalPaginas, total, porPagina, setPagina, irAItem }.
 * Si la lista se achica (ej: al quitar un turno), la página se ajusta sola.
 */
export default function usePaginacion(items, porPagina = 10) {
  const [paginaElegida, setPagina] = useState(1)
  const total = items.length
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina))
  const pagina = Math.min(paginaElegida, totalPaginas)
  const visibles = items.slice((pagina - 1) * porPagina, pagina * porPagina)

  /** Va a la página donde está el elemento número `indice` de la lista. */
  function irAItem(indice) {
    if (indice >= 0) setPagina(Math.floor(indice / porPagina) + 1)
  }

  return { visibles, pagina, totalPaginas, total, porPagina, setPagina, irAItem }
}
