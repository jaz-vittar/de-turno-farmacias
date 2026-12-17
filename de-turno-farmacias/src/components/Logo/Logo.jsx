import { CRUZ_BROTE, HOJAS } from '../../datos/marca.js'
import './Logo.css'

// Colores del isotipo según dónde va: línea (cruz, tallo y borde de las hojas) y relleno de las hojas
const colores = {
  principal: { linea: 'var(--verde)', relleno: 'var(--tigre)' }, // sitio y app
  oscuro: { linea: 'var(--superficie)', relleno: 'var(--tigre)' }, // sobre violeta u oscuro
  acento: { linea: 'var(--tigre)', relleno: 'var(--verde)' }, // solo en la página 404
  'una-tinta': { linea: 'var(--texto)', relleno: 'var(--superficie)' }, // impresión y sellos
}

/**
 * variante: colores del isotipo (principal | oscuro | acento | una-tinta)
 * sobreOscuro: pone el texto en claro para fondos violetas u oscuros
 * lugar: texto chico debajo del nombre (ej: "Administración" en el panel)
 * Por debajo de 20 px usá soloIsotipo (sin el nombre).
 */
export default function Logo({
  variante = 'principal',
  tamano = 36,
  soloIsotipo = false,
  mostrarLugar = true,
  lugar = 'Tucumán',
  sobreOscuro = false,
  className = '',
}) {
  const { linea, relleno } = colores[variante] ?? colores.principal

  const isotipo = (
    <svg
      className="logo__isotipo"
      width={tamano}
      height={tamano}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={CRUZ_BROTE}
        fill="none"
        stroke={linea}
        strokeWidth="3.2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {HOJAS.map((hoja) => (
        <path key={hoja} d={hoja} fill={relleno} stroke={linea} strokeWidth="1.8" strokeLinejoin="round" />
      ))}
    </svg>
  )

  if (soloIsotipo) {
    return (
      <span className={`logo ${className}`.trim()} role="img" aria-label="de turno">
        {isotipo}
      </span>
    )
  }

  return (
    <span
      className={['logo', sobreOscuro && 'logo--sobre-oscuro', className].filter(Boolean).join(' ')}
      style={{ '--logo-tamano': `${tamano}px` }}
    >
      {isotipo}
      <span className="logo__texto">
        <span className="logo__marca">
          de <span className="logo__marca-turno">turno</span>
        </span>
        {mostrarLugar && <span className="logo__lugar">{lugar}</span>}
      </span>
    </span>
  )
}
