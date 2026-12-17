import EnlaceRuta from '../EnlaceRuta/EnlaceRuta.jsx'
import Icono from '../Icono/Icono.jsx'
import Logo from '../Logo/Logo.jsx'
import './PiePagina.css'

/**
 * Pie de página oscuro.
 * columnas: [{ titulo, enlaces: [{ texto, ruta, icono? }] }]
 * descripcion: texto debajo del logo
 * emergencias: número para el recuadro "¿Es una emergencia?" (null para ocultarlo)
 * notaIzquierda / notaDerecha: la línea final
 */
export default function PiePagina({
  columnas = [],
  descripcion = 'Las farmacias de turno de Capital, Yerba Buena, Tafí Viejo y Banda del Río Salí, en un solo lugar.',
  emergencias = '107',
  notaIzquierda = `© ${new Date().getFullYear()} De Turno · Hecho en Tucumán`,
  notaDerecha = 'Solo informamos turnos y disponibilidad. No vendemos ni recomendamos medicamentos.',
  className = '',
}) {
  return (
    <footer className={`pie-pagina ${className}`.trim()}>
      <div className="pie-pagina__contenido">
        <div className="pie-pagina__marca">
          <Logo variante="oscuro" sobreOscuro mostrarLugar={false} tamano={30} />
          <p className="pie-pagina__descripcion">{descripcion}</p>

          {emergencias && (
            <div className="pie-pagina__emergencia">
              <div>
                <p className="pie-pagina__emergencia-titulo">¿Es una emergencia?</p>
                <p className="pie-pagina__emergencia-texto">Llamá a emergencias médicas.</p>
              </div>
              <a
                href={`tel:${emergencias}`}
                className="pie-pagina__emergencia-numero"
                aria-label={`Llamar al ${emergencias}, emergencias médicas`}
              >
                {emergencias}
              </a>
            </div>
          )}
        </div>

        {columnas.map((columna) => (
          <nav key={columna.titulo} className="pie-pagina__columna" aria-label={columna.titulo}>
            <p className="etiqueta pie-pagina__titulo">{columna.titulo}</p>
            <ul>
              {columna.enlaces.map((enlace) => (
                <li key={enlace.ruta}>
                  <EnlaceRuta ruta={enlace.ruta} marcarActivo={false}>
                    {enlace.icono && <Icono nombre={enlace.icono} tamano={14} />}
                    {enlace.texto}
                  </EnlaceRuta>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="pie-pagina__final">
        <p>{notaIzquierda}</p>
        <p>{notaDerecha}</p>
      </div>
    </footer>
  )
}
