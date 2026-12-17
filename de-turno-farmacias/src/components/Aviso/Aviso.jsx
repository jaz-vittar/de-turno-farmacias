import Icono from '../Icono/Icono.jsx'
import './Aviso.css'

const iconos = {
  exito: 'check',
  error: 'alerta',
  info: 'info',
  atencion: 'alerta',
}

/**
 * Mensaje en línea.
 * tipo: exito | error | info | atencion
 * accion: nodo opcional a la derecha (ej: un <Boton>)
 */
export default function Aviso({ tipo = 'info', titulo, children, accion, onCerrar, className = '' }) {
  return (
    <div className={`aviso aviso--${tipo} ${className}`.trim()} role={tipo === 'error' ? 'alert' : 'status'}>
      <span className="aviso__icono">
        <Icono nombre={iconos[tipo]} tamano={18} />
      </span>

      <div className="aviso__contenido">
        {titulo && <p className="aviso__titulo">{titulo}</p>}
        {children && <div className="aviso__texto">{children}</div>}
      </div>

      {accion && <div className="aviso__accion">{accion}</div>}

      {onCerrar && (
        <button type="button" className="aviso__cerrar" onClick={onCerrar} aria-label="Cerrar aviso">
          <Icono nombre="cerrar" tamano={18} />
        </button>
      )}
    </div>
  )
}
