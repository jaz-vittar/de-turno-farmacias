import { Link } from 'react-router'
import { CRUZ } from '../../datos/marca.js'
import Icono from '../Icono/Icono.jsx'
import './ListaTurnosDia.css'

/**
 * Lista de las farmacias de turno de un día (calendario en el celular).
 * turnos: [{ id, farmaciaId, farmacia, direccion, zona, horario, nocturno }]
 *   nocturno: cruz tigre sobre flor pálida en vez de verde
 * rutaFarmacia(turno): a dónde lleva cada fila (ej: la farmacia en el mapa)
 */
export default function ListaTurnosDia({ turnos, rutaFarmacia, textoVacio = 'Todavía no hay turnos cargados para este día.', className = '' }) {
  if (!turnos.length) return <p className="lista-turnos-dia__vacio">{textoVacio}</p>

  return (
    <ul className={`lista-turnos-dia ${className}`.trim()}>
      {turnos.map((turno) => (
        <li key={turno.id}>
          <Link to={rutaFarmacia(turno)} className="lista-turnos-dia__fila">
            <span
              className={`lista-turnos-dia__icono${turno.nocturno ? ' lista-turnos-dia__icono--noche' : ''}`}
              aria-hidden="true"
            >
              <svg viewBox="0 0 48 48">
                <path d={CRUZ} />
              </svg>
            </span>
            <span className="lista-turnos-dia__textos">
              <span className="lista-turnos-dia__nombre">{turno.farmacia}</span>
              <span className="lista-turnos-dia__detalle">
                {turno.direccion} · {turno.zona}
              </span>
              <span className="lista-turnos-dia__detalle">{turno.horario}</span>
            </span>
            <Icono nombre="chevronDerecha" tamano={18} className="lista-turnos-dia__flecha" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
