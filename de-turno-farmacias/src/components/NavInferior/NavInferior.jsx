import Icono from '../Icono/Icono.jsx'
import './NavInferior.css'

/**
 * Barra de navegación de abajo, solo en celular.
 * items: [{ id, etiqueta, icono, href }]  ·  activo: id del item actual
 * fija: false para mostrarla en el lugar (útil en el muestrario)
 */
export default function NavInferior({ items, activo, fija = true, className = '' }) {
  const clases = ['nav-inferior', fija && 'nav-inferior--fija', className].filter(Boolean).join(' ')

  return (
    <nav className={clases} aria-label="Secciones">
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={item.href}
              className="nav-inferior__item"
              aria-current={item.id === activo ? 'page' : undefined}
            >
              <span className="nav-inferior__icono">
                <Icono nombre={item.icono} tamano={22} />
              </span>
              <span className="nav-inferior__texto">{item.etiqueta}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
