import { aISO, fechaCorta } from '../../utils/fechas.js'
import './BarraConexion.css'

const formatoHora = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

/** "a las 16:40" si es de hoy; "del jue 17/12, 16:40" si es de otro día. */
function cuando(guardadoEn) {
  const fecha = new Date(guardadoEn)
  const hora = formatoHora.format(fecha)
  return aISO(fecha) === aISO(new Date()) ? `de las ${hora}` : `del ${fechaCorta(fecha)}, ${hora}`
}

/**
 * Franja de arriba cuando no hay internet.
 * guardadoEn: cuándo se trajeron los turnos que se están mostrando (milisegundos). Sin dato muestra un texto genérico.
 */
export default function BarraConexion({ guardadoEn, className = '' }) {
  return (
    <div className={`barra-conexion ${className}`.trim()} role="status">
      <span className="barra-conexion__punto" aria-hidden="true" />
      Sin conexión · {guardadoEn ? `turnos guardados ${cuando(guardadoEn)}` : 'mostrando los turnos guardados'}
    </div>
  )
}
