import './Logo.css'

// Según la guía de identidad
const colores = {
  principal: { fondo: 'var(--verde)', cruz: 'var(--superficie)' }, // sitio, app y favicon
  oscuro: { fondo: 'var(--lima)', cruz: 'var(--texto)' }, // sobre oscuro: panel de administración
  acento: { fondo: 'var(--tigre)', cruz: 'var(--superficie)' }, // solo en la página 404
  'una-tinta': { fondo: 'var(--superficie)', cruz: 'var(--texto)', borde: 'var(--texto)' }, // impresión y sellos
}

// Cruz rellena de puntas rectas: ocupa algo más de la mitad del cuadrado
const CRUZ = 'M19.2 10h9.6v9.2h9.2v9.6h-9.2V38h-9.6v-9.2H10v-9.6h9.2z'

/**
 * variante: color del isotipo (principal | oscuro | acento | una-tinta)
 * sobreOscuro: pone el texto en claro para fondos verdes u oscuros
 * Por debajo de 16 px usá soloIsotipo (sin el nombre). Dejá libre alrededor al menos media cruz.
 */
export default function Logo({
  variante = 'principal',
  tamano = 36,
  soloIsotipo = false,
  mostrarLugar = true,
  sobreOscuro = false,
  className = '',
}) {
  const { fondo, cruz, borde } = colores[variante] ?? colores.principal

  const isotipo = (
    <svg
      className="logo__isotipo"
      width={tamano}
      height={tamano}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <rect
        x="1"
        y="1"
        width="46"
        height="46"
        rx="14.5"
        fill={fondo}
        stroke={borde ?? 'none'}
        strokeWidth="2.5"
      />
      <path d={CRUZ} fill={cruz} />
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
          de <em>turno</em>
        </span>
        {mostrarLugar && <span className="logo__lugar">Tucumán</span>}
      </span>
    </span>
  )
}
