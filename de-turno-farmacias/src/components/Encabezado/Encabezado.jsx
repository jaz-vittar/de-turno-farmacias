import { Link } from 'react-router'
import Boton from '../Boton/Boton.jsx'
import EnlaceRuta from '../EnlaceRuta/EnlaceRuta.jsx'
import Icono from '../Icono/Icono.jsx'
import Logo from '../Logo/Logo.jsx'
import './Encabezado.css'

/**
 * Barra superior. En celular se oculta la navegación (la reemplaza NavInferior).
 * enlaces: [{ texto, ruta }]  (el activo se marca solo según la URL)
 * guardadas: { ruta, cantidad }  botón "Guardadas" con contador
 * accion: { texto, ruta }  (ej: "Sumá tu farmacia")
 * Solo en celular (en computadora no se ven):
 *   extraCelular: nodo a la derecha (ej: el selector "Centro"); reemplaza a Guardadas y la acción
 *   volver: { texto, ruta } pone "‹ Más" en lugar del logo (páginas internas)
 */
export default function Encabezado({ enlaces = [], guardadas, accion, extraCelular, volver, className = '' }) {
  return (
    <header
      className={['encabezado', extraCelular && 'encabezado--con-extra', volver && 'encabezado--con-volver', className]
        .filter(Boolean)
        .join(' ')}
    >
      <EnlaceRuta ruta="/" marcarActivo={false} className="encabezado__inicio" aria-label="de turno, ir al inicio">
        <Logo tamano={34} />
      </EnlaceRuta>

      {volver && (
        <EnlaceRuta ruta={volver.ruta} marcarActivo={false} className="encabezado__volver">
          <Icono nombre="chevronIzquierda" tamano={20} />
          {volver.texto}
        </EnlaceRuta>
      )}

      {enlaces.length > 0 && (
        <nav className="encabezado__nav" aria-label="Principal">
          <ul>
            {enlaces.map((enlace) => (
              <li key={enlace.ruta}>
                <EnlaceRuta ruta={enlace.ruta} className="encabezado__enlace">
                  {enlace.texto}
                </EnlaceRuta>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="encabezado__acciones">
        {guardadas && (
          <Link
            to={guardadas.ruta}
            className="encabezado__guardadas"
            aria-label={`Guardadas: ${guardadas.cantidad} ${guardadas.cantidad === 1 ? 'farmacia' : 'farmacias'}`}
          >
            <Icono nombre="guardado" tamano={16} />
            <span className="encabezado__guardadas-texto">Guardadas</span>
            <span className={`encabezado__contador${guardadas.cantidad > 0 ? ' encabezado__contador--activo' : ''}`}>
              {guardadas.cantidad}
            </span>
          </Link>
        )}

        {accion && (
          <Boton variante="secundario" tamano="chico" ruta={accion.ruta} className="encabezado__accion">
            {accion.texto}
          </Boton>
        )}
      </div>

      {extraCelular && <div className="encabezado__extra">{extraCelular}</div>}
    </header>
  )
}
