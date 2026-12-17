import Boton from '../Boton/Boton.jsx'
import Logo from '../Logo/Logo.jsx'
import './Encabezado.css'

/**
 * Barra superior. En celular se oculta la navegación (la reemplaza NavInferior).
 * enlaces: [{ texto, href, activo }]
 * accion: { texto, href }  (ej: "Sumá tu farmacia")
 */
export default function Encabezado({ enlaces = [], accion, className = '' }) {
  return (
    <header className={`encabezado ${className}`.trim()}>
      <a href="/" className="encabezado__inicio">
        <Logo tamano={34} />
      </a>

      {enlaces.length > 0 && (
        <nav className="encabezado__nav" aria-label="Principal">
          <ul>
            {enlaces.map((enlace) => (
              <li key={enlace.href}>
                <a
                  href={enlace.href}
                  className="encabezado__enlace"
                  aria-current={enlace.activo ? 'page' : undefined}
                >
                  {enlace.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {accion && (
        <Boton variante="secundario" tamano="chico" href={accion.href} className="encabezado__accion">
          {accion.texto}
        </Boton>
      )}
    </header>
  )
}
