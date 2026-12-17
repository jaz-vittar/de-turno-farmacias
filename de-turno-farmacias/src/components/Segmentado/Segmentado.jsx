import { useId } from 'react'
import './Segmentado.css'

/**
 * Elegir una opción entre pocas, en botones pegados (ej: horario "24 h" / "Noche 20 a 8").
 * Por dentro son radios nativos: se maneja con el teclado (flechas) y lo entienden los lectores de pantalla.
 * opciones: [{ valor, etiqueta }]
 */
export default function Segmentado({ leyenda, opciones, valor, onCambiar, className = '' }) {
  const nombre = useId()

  return (
    <fieldset className={`segmentado ${className}`.trim()}>
      <legend className="segmentado__leyenda">{leyenda}</legend>
      <div className="segmentado__opciones">
        {opciones.map((opcion) => (
          <label key={opcion.valor} className="segmentado__opcion">
            <input
              type="radio"
              name={nombre}
              value={opcion.valor}
              checked={valor === opcion.valor}
              onChange={() => onCambiar(opcion.valor)}
              className="segmentado__input"
            />
            <span className="segmentado__texto">{opcion.etiqueta}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
