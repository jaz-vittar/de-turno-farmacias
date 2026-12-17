import './Mas.css'

/**
 * Molde de las páginas internas de Más (Contacto, Sumá tu farmacia, Sobre De Turno, Aviso legal).
 * En el celular el encabezado muestra "‹ Más" para volver.
 * titulo admite <em> para la palabra en cursiva.
 */
export default function PaginaMas({ titulo, tituloPestana, descripcion, children }) {
  return (
    <div className="mas mas--interna">
      <title>{`${tituloPestana} · de turno`}</title>
      <h1 className="mas__titulo">{titulo}</h1>
      {descripcion && <p className="mas__descripcion">{descripcion}</p>}
      {children}
    </div>
  )
}
