import Boton from '../Boton/Boton.jsx'
import SelectorDias from '../SelectorDias/SelectorDias.jsx'
import TablaTurnos from '../TablaTurnos/TablaTurnos.jsx'
import Titular from '../Titular/Titular.jsx'
import './CalendarioTurnos.css'

/**
 * Sección "Calendario de turnos": tira de días + tabla del día elegido.
 * dias / seleccionado / onSeleccionar / hoy: como en SelectorDias
 * turnos: filas de TablaTurnos para el día elegido
 * onCompartir: si viene, muestra "Compartir este día"
 */
export default function CalendarioTurnos({ dias, seleccionado, onSeleccionar, hoy, turnos, onCompartir, id, className = '' }) {
  return (
    <section id={id} className={`calendario-turnos ${className}`.trim()}>
      <Titular
        nivel={2}
        antetitulo={`Próximos ${dias.length} días`}
        acciones={
          onCompartir && (
            <Boton variante="secundario" tamano="chico" onClick={onCompartir}>
              Compartir este día
            </Boton>
          )
        }
      >
        Calendario de <em>turnos</em>
      </Titular>

      <SelectorDias dias={dias} seleccionado={seleccionado} onSeleccionar={onSeleccionar} hoy={hoy} />

      <TablaTurnos turnos={turnos} textoVacio="Todavía no hay turnos cargados para este día." />
    </section>
  )
}
