import './Logo.css'

const colores = {
  principal: { fondo: 'var(--verde)', cruz: 'var(--superficie)' },
  oscuro: { fondo: 'var(--verde-oscuro)', cruz: 'var(--lima)' },
  acento: { fondo: 'var(--tigre)', cruz: 'var(--superficie)' },
  'una-tinta': { fondo: 'none', cruz: 'var(--verde)', borde: 'var(--verde)' },
}

/**
 * variante: color del isotipo (principal | oscuro | acento | una-tinta)
 * sobreOscuro: pone el texto en claro para fondos verdes u oscuros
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
        rx="13"
        fill={fondo}
        stroke={borde ?? 'none'}
        strokeWidth="2"
      />
      <path d="M24 14v20M14 24h20" stroke={cruz} strokeWidth="7" strokeLinecap="round" />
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
