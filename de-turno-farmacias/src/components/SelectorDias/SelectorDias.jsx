import { aISO, desdeISO, diaCorto, fechaLarga } from '../../utils/fechas.js'
import './SelectorDias.css'

/**
 * Tira de días para el calendario de turnos.
 * dias: [{ fecha: '2026-12-16', nota: 'Feriado' }, ...]  (nota es opcional)
 * seleccionado: '2026-12-16'
 */
export default function SelectorDias({ dias, seleccionado, onSeleccionar, hoy = aISO(new Date()), className = '' }) {
  return (
    <div className={`selector-dias ${className}`.trim()} role="group" aria-label="Elegir día">
      {dias.map(({ fecha, nota }) => {
        const dia = desdeISO(fecha)
        const activo = fecha === seleccionado
        const esHoy = fecha === hoy

        return (
          <button
            key={fecha}
            type="button"
            className={`selector-dias__dia${activo ? ' selector-dias__dia--activo' : ''}`}
            aria-pressed={activo}
            aria-label={`${esHoy ? 'Hoy, ' : ''}${fechaLarga(dia)}${nota ? `, ${nota}` : ''}`}
            onClick={() => onSeleccionar?.(fecha)}
          >
            <span className="selector-dias__semana">{esHoy ? 'Hoy' : diaCorto(dia)}</span>
            <span className="selector-dias__numero">{dia.getDate()}</span>
            {nota && <span className="selector-dias__nota">{nota}</span>}
          </button>
        )
      })}
    </div>
  )
}
