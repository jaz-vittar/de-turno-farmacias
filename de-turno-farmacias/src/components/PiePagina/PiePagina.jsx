import { Link } from 'react-router'
import Logo from '../Logo/Logo.jsx'
import './PiePagina.css'

const avisoPorDefecto =
  'Informamos qué farmacias están de turno según el cronograma oficial. No vendemos medicamentos ni indicamos tratamientos o dosis: ante cualquier duda, consultá a tu médico o farmacéutico.'

/**
 * columnas: [{ titulo, enlaces: [{ texto, ruta }] }]
 */
export default function PiePagina({ columnas = [], aviso = avisoPorDefecto, className = '' }) {
  return (
    <footer className={`pie-pagina ${className}`.trim()}>
      <div className="pie-pagina__marca">
        <Logo tamano={30} />
        <p className="pie-pagina__aviso">{aviso}</p>
      </div>

      {columnas.map((columna) => (
        <nav key={columna.titulo} className="pie-pagina__columna" aria-label={columna.titulo}>
          <p className="etiqueta pie-pagina__titulo">{columna.titulo}</p>
          <ul>
            {columna.enlaces.map((enlace) => (
              <li key={enlace.ruta}>
                <Link to={enlace.ruta}>{enlace.texto}</Link>
              </li>
            ))}
          </ul>
        </nav>
      ))}

      <p className="pie-pagina__copy">© {new Date().getFullYear()} de turno · Tucumán</p>
    </footer>
  )
}
