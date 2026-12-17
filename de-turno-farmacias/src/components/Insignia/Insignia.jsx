import './Insignia.css'

/**
 * Etiqueta chica de estado.
 * variante: abierta | abre | cerrada | zona | horario | noche | nueva | lima
 */
export default function Insignia({ variante = 'zona', children, className = '' }) {
  return (
    <span className={`insignia insignia--${variante} ${className}`.trim()}>
      {(variante === 'abierta' || variante === 'abre') && <span className="insignia__punto" aria-hidden="true" />}
      {children}
    </span>
  )
}
