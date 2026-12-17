import './Titular.css'

/**
 * Título de página o sección con la palabra clave en cursiva:
 *   <Titular antetitulo="Miércoles 16 de diciembre">Farmacias de turno <em>hoy</em></Titular>
 * nivel: 1 (título de página) o 2 (sección)
 * acciones: nodo a la derecha (ej: un selector o botón)
 */
export default function Titular({ antetitulo, descripcion, nivel = 1, acciones, children, className = '' }) {
  const Encabezado = nivel === 1 ? 'h1' : 'h2'

  return (
    <div className={`titular titular--nivel-${nivel} ${className}`.trim()}>
      <div className="titular__textos">
        {antetitulo && <p className="etiqueta titular__antetitulo">{antetitulo}</p>}
        <Encabezado className="titular__titulo">{children}</Encabezado>
        {descripcion && <p className="titular__descripcion">{descripcion}</p>}
      </div>
      {acciones && <div className="titular__acciones">{acciones}</div>}
    </div>
  )
}
