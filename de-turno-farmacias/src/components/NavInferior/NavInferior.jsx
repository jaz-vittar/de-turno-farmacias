import EnlaceRuta from '../EnlaceRuta/EnlaceRuta.jsx'
import Icono from '../Icono/Icono.jsx'
import './NavInferior.css'

/**
 * Barra de navegación de abajo, solo en celular.
 * items: [{ etiqueta, icono, ruta }]  (el activo se marca solo según la URL)
 *   La ruta puede ser una sección ("/#calendario") o abrir una ventana ("?guardadas=1").
 * fija: false para mostrarla en el lugar (útil en el muestrario)
 */
export default function NavInferior({ items, fija = true, className = '' }) {
  const clases = ['nav-inferior', fija && 'nav-inferior--fija', className].filter(Boolean).join(' ')

  return (
    <nav className={clases} aria-label="Secciones">
      <ul>
        {items.map((item) => (
          <li key={item.ruta}>
            <EnlaceRuta ruta={item.ruta} className="nav-inferior__item">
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
