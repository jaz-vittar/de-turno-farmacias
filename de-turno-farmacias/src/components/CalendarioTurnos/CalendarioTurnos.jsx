import { useEffect, useRef, useState } from 'react'
import Boton from '../Boton/Boton.jsx'
import Insignia from '../Insignia/Insignia.jsx'
import SelectorDias from '../SelectorDias/SelectorDias.jsx'
import TablaTurnos from '../TablaTurnos/TablaTurnos.jsx'
import Titular from '../Titular/Titular.jsx'
import './CalendarioTurnos.css'

/**
 * Sección "Calendario de turnos": tira de días (una fila que se desplaza, con flechas) + tabla del día elegido.
 * dias / seleccionado / onSeleccionar / hoy: como en SelectorDias
 * turnos: filas de TablaTurnos para el día elegido
 * onCompartir: si viene, muestra "Compartir este día"
 * El día elegido muestra "Feriado · Navidad" si en `dias` trae el nombre del feriado.
 */
export default function CalendarioTurnos({ dias, seleccionado, onSeleccionar, hoy, turnos, onCompartir, id, className = '' }) {
  const tira = useRef(null)
  const [bordes, setBordes] = useState({ inicio: true, fin: false })
  const feriado = dias.find((d) => d.fecha === seleccionado)?.feriado

  // Habilita o no cada flecha según dónde quedó la tira
  function medir() {
    const lista = tira.current?.querySelector('.selector-dias')
    if (!lista) return
    setBordes({
      inicio: lista.scrollLeft <= 2,
      fin: lista.scrollLeft + lista.clientWidth >= lista.scrollWidth - 2,
    })
  }

  useEffect(() => {
    medir()
    window.addEventListener('resize', medir)
    return () => window.removeEventListener('resize', medir)
  }, [])

  // Si el día elegido quedó fuera de la vista (ej: entraron con ?dia=...), la tira se mueve hasta él
  useEffect(() => {
    const lista = tira.current?.querySelector('.selector-dias')
    const activo = lista?.querySelector('.selector-dias__dia--activo')
    if (!activo) return
    const izquierda = activo.getBoundingClientRect().left - lista.getBoundingClientRect().left + lista.scrollLeft
    const visible = izquierda >= lista.scrollLeft && izquierda + activo.offsetWidth <= lista.scrollLeft + lista.clientWidth
    if (!visible) lista.scrollTo({ left: izquierda - 3, behavior: 'instant' })
  }, [seleccionado])

  // Avanza o retrocede una semana (lo que entra a la vista)
  function mover(sentido) {
    const lista = tira.current?.querySelector('.selector-dias')
    lista?.scrollBy({ left: sentido * lista.clientWidth, behavior: 'smooth' })
  }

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

      <div className="calendario-turnos__tira" ref={tira} onScrollCapture={medir}>
        <Boton
          variante="secundario"
          soloIcono
          icono="chevronIzquierda"
          className="calendario-turnos__flecha"
          onClick={() => mover(-1)}
          disabled={bordes.inicio}
        >
          Días anteriores
        </Boton>
        <SelectorDias
          dias={dias}
          seleccionado={seleccionado}
          onSeleccionar={onSeleccionar}
          hoy={hoy}
          className="calendario-turnos__dias"
        />
        <Boton
          variante="secundario"
          soloIcono
          icono="chevronDerecha"
          className="calendario-turnos__flecha"
          onClick={() => mover(1)}
          disabled={bordes.fin}
        >
          Días siguientes
        </Boton>
      </div>

      {feriado && (
        <Insignia variante="noche" className="calendario-turnos__feriado">
          Feriado · {feriado}
        </Insignia>
      )}

      <TablaTurnos turnos={turnos} textoVacio="Todavía no hay turnos cargados para este día." />
    </section>
  )
}
