/** Separa una ruta como "/#calendario" o "?guardadas=1" en sus partes. */
export function separarRuta(ruta) {
  const soloParametros = ruta.startsWith('?')
  const url = new URL(ruta, 'http://local')
  return { pathname: url.pathname, hash: url.hash.slice(1), soloParametros }
}

/** true si la ruta corresponde a la ubicación actual (incluye la sección: "/#mapa" no es lo mismo que "/"). */
export function esRutaActiva(ubicacion, ruta) {
  const { pathname, hash, soloParametros } = separarRuta(ruta)
  if (soloParametros) return false // abre una ventana, no es una página
  return ubicacion.pathname === pathname && ubicacion.hash.slice(1) === hash
}

const comportamiento = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'

/** Baja hasta el elemento con ese id. Devuelve false si todavía no está en la página. */
export function desplazarA(id) {
  const elemento = document.getElementById(id)
  if (!elemento) return false
  elemento.scrollIntoView({ behavior: comportamiento(), block: 'start' })
  return true
}

/** Sube con la misma animación hasta el principio de la página. */
export function desplazarArriba() {
  window.scrollTo({ top: 0, behavior: comportamiento() })
}
