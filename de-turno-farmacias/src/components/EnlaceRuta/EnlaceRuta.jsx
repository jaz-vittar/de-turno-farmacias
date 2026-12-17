import { Link, useLocation } from 'react-router'
import { desplazarA, desplazarArriba, esRutaActiva, separarRuta } from '../../utils/rutas.js'

/**
 * Link interno que entiende secciones ("/#calendario"):
 * - marca aria-current="page" solo en la sección actual (marcarActivo)
 * - si el destino está en la misma página, se desplaza con animación aunque la URL no cambie:
 *   hasta la sección, o hasta arriba si el link no tiene sección (ej: "Turnos de hoy")
 */
export default function EnlaceRuta({ ruta, marcarActivo = true, onClick, children, ...resto }) {
  const ubicacion = useLocation()
  const { pathname, hash, soloParametros } = separarRuta(ruta)
  const activo = marcarActivo && esRutaActiva(ubicacion, ruta)

  function alClickear(evento) {
    onClick?.(evento)
    if (soloParametros || pathname !== ubicacion.pathname) return
    if (hash) desplazarA(hash)
    else desplazarArriba()
  }

  return (
    <Link to={ruta} aria-current={activo ? 'page' : undefined} onClick={alClickear} {...resto}>
      {children}
    </Link>
  )
}
