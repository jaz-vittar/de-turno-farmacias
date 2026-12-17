import Icono from '../Icono/Icono.jsx'
import './EstadoVacio.css'

/**
 * Tarjeta para estados vacíos y errores (sin conexión, sin ubicación, ninguna abierta...).
 * titulo admite <em> para la palabra en cursiva.
 * tono: neutro | error  (color de fondo de la tarjeta)
 * colorIcono: verde | info | tigre  (por defecto tigre en errores y verde en el resto)
 * children: los botones de acción
 */
export default function EstadoVacio({
  icono = 'info',
  titulo,
  descripcion,
  tono = 'neutro',
  colorIcono = tono === 'error' ? 'tigre' : 'verde',
  children,
  className = '',
}) {
  return (
    <div className={`estado-vacio estado-vacio--${tono} ${className}`.trim()}>
      <span className={`estado-vacio__icono estado-vacio__icono--${colorIcono}`} aria-hidden="true">
        <Icono nombre={icono} tamano={20} />
      </span>
      <h3 className="estado-vacio__titulo">{titulo}</h3>
      {descripcion && <p className="estado-vacio__descripcion">{descripcion}</p>}
      {children && <div className="estado-vacio__acciones">{children}</div>}
    </div>
  )
}
