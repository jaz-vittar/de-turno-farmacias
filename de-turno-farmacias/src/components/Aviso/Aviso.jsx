import Icono from '../Icono/Icono.jsx'
import './Aviso.css'

// Glifo blanco dentro de un círculo del color del aviso
const glifos = {
  exito: <path d="M6 10.2l2.6 2.6L14 7.4" />,
  error: <path d="M10 5.5v5.5M10 14.2v.3" />,
  atencion: <path d="M10 5.5v5.5M10 14.2v.3" />,
  info: <path d="M10 9v5.5M10 5.8v.3" />,
  neutro: <path d="M10 9v5.5M10 5.8v.3" />,
}

/**
 * Mensaje en línea.
 * tipo: exito | error | info | atencion | neutro
 * accion: nodo opcional a la derecha (ej: un <Boton>)
 * rol: por defecto "alert" en errores y "status" en el resto; null para no ponerle rol
 */
export default function Aviso({
  tipo = 'info',
  titulo,
  children,
  accion,
  onCerrar,
  rol = tipo === 'error' ? 'alert' : 'status',
  className = '',
}) {
  return (
    <div className={`aviso aviso--${tipo} ${className}`.trim()} role={rol ?? undefined}>
      <svg className="aviso__icono" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
        <circle cx="10" cy="10" r="9" fill="currentColor" />
        <g fill="none" stroke="var(--superficie)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {glifos[tipo]}
        </g>
      </svg>

      <div className="aviso__contenido">
        {titulo && <p className="aviso__titulo">{titulo}</p>}
        {children && <div className="aviso__texto">{children}</div>}
      </div>

      {accion && <div className="aviso__accion">{accion}</div>}

      {onCerrar && (
        <button type="button" className="aviso__cerrar" onClick={onCerrar} aria-label="Cerrar aviso">
          <Icono nombre="cerrar" tamano={16} />
        </button>
      )}
    </div>
  )
}
