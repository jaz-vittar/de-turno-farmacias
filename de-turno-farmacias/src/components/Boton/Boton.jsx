import Icono from '../Icono/Icono.jsx'
import './Boton.css'

/**
 * Con `href` se dibuja como <a>, si no como <button>.
 * variante: primario | secundario | lima | fantasma
 * tamano: normal | chico
 * soloIcono: el texto (children) queda oculto pero lo leen los lectores de pantalla.
 */
export default function Boton({
  variante = 'primario',
  tamano = 'normal',
  icono,
  iconoDerecha,
  soloIcono = false,
  bloque = false,
  href,
  type = 'button',
  className = '',
  children,
  ...resto
}) {
  const clases = [
    'boton',
    `boton--${variante}`,
    `boton--${tamano}`,
    soloIcono && 'boton--solo-icono',
    bloque && 'boton--bloque',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const tamanoIcono = tamano === 'chico' ? 16 : 18

  const contenido = (
    <>
      {icono && <Icono nombre={icono} tamano={tamanoIcono} />}
      {children && <span className={soloIcono ? 'boton__texto-oculto' : undefined}>{children}</span>}
      {iconoDerecha && <Icono nombre={iconoDerecha} tamano={tamanoIcono} />}
    </>
  )

  if (href) {
    return (
      <a href={href} className={clases} {...resto}>
        {contenido}
      </a>
    )
  }

  return (
    <button type={type} className={clases} {...resto}>
      {contenido}
    </button>
  )
}
