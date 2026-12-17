import { Link, NavLink } from 'react-router'
import Boton from '../Boton/Boton.jsx'
import Logo from '../Logo/Logo.jsx'
import './Encabezado.css'

/**
 * Barra superior. En celular se oculta la navegación (la reemplaza NavInferior).
 * enlaces: [{ texto, ruta }]  (el activo se marca solo según la URL)
 * accion: { texto, ruta }  (ej: "Sumá tu farmacia")
 */
export default function Encabezado({ enlaces = [], accion, className = '' }) {
  return (
    <header className={`encabezado ${className}`.trim()}>
      <Link to="/" className="encabezado__inicio">
        <Logo tamano={34} />
      </Link>

      {enlaces.length > 0 && (
        <nav className="encabezado__nav" aria-label="Principal">
          <ul>
            {enlaces.map((enlace) => (
              <li key={enlace.ruta}>
                <NavLink to={enlace.ruta} end className="encabezado__enlace">
                  {enlace.texto}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {accion && (
        <Boton variante="secundario" tamano="chico" ruta={accion.ruta} className="encabezado__accion">
          {accion.texto}
        </Boton>
      )}
    </header>
  )
}
