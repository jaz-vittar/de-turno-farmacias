import './BarraConexion.css'

/**
 * Franja de arriba cuando no hay internet.
 * hora: de cuándo son los datos guardados (ej: "16:40"). Sin hora muestra un texto genérico.
 */
export default function BarraConexion({ hora, className = '' }) {
  return (
    <div className={`barra-conexion ${className}`.trim()} role="status">
      <span className="barra-conexion__punto" aria-hidden="true" />
      Sin conexión · {hora ? `datos de las ${hora}` : 'mostrando datos guardados'}
    </div>
  )
}
