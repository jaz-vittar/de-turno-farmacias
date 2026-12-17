import { useLocation } from 'react-router'
import EnlaceRuta from '../EnlaceRuta/EnlaceRuta.jsx'
import Icono from '../Icono/Icono.jsx'
import './NavInferior.css'

/** "/mas" queda activa también en "/mas/contacto"; "/" solo en el inicio. */
function estaActiva(pathname, ruta) {
  if (ruta === '/') return pathname === '/'
  return pathname === ruta || pathname.startsWith(`${ruta}/`)
}

/**
 * Barra de navegación de abajo, solo en celular.
 * items: [{ etiqueta, icono, ruta }]  (el activo se marca solo según la URL, incluidas sus páginas internas)
 * fija: false para mostrarla en el lugar, sin fijarla abajo de la pantalla
 */
export default function NavInferior({ items, fija = true, className = '' }) {
  const { pathname } = useLocation()
  const clases = ['nav-inferior', fija && 'nav-inferior--fija', className].filter(Boolean).join(' ')

  return (
    <nav className={clases} aria-label="Secciones">
      <ul>
        {items.map((item) => (
          <li key={item.ruta}>
            <EnlaceRuta
              ruta={item.ruta}
              marcarActivo={false}
              aria-current={estaActiva(pathname, item.ruta) ? 'page' : undefined}
              className="nav-inferior__item"
            >
              <span className="nav-inferior__icono">
                <Icono nombre={item.icono} tamano={22} />
              </span>
              <span className="nav-inferior__texto">{item.etiqueta}</span>
            </EnlaceRuta>
          </li>
        ))}
      </ul>
    </nav>
  )
}
