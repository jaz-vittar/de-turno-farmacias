import { aISO, desdeISO } from './fechas.js'

/**
 * Un turno es { farmaciaId, fecha: '2026-12-16', desde: '08:00', hasta: '08:00' }.
 * Si `hasta` es menor o igual que `desde`, el turno termina al día siguiente.
 */

function conHora(fecha, hora) {
  const [h, m] = hora.split(':').map(Number)
  const resultado = new Date(fecha)
  resultado.setHours(h, m, 0, 0)
  return resultado
}

/** { inicio: Date, fin: Date } del turno. */
export function intervaloTurno(turno) {
  const dia = desdeISO(turno.fecha)
  const inicio = conHora(dia, turno.desde)
  const fin = conHora(dia, turno.hasta)
  if (fin <= inicio) fin.setDate(fin.getDate() + 1)
  return { inicio, fin }
}

/** "08:00" -> "8:00" */
export function horaCorta(hora) {
  return hora.replace(/^0(\d)/, '$1')
}

function duracionHoras(turno) {
  const { inicio, fin } = intervaloTurno(turno)
  return Math.round((fin - inicio) / 3_600_000)
}

/** true si el turno cubre las 24 h. */
export function esCompleto(turno) {
  return duracionHoras(turno) >= 24
}

/** true si el turno es solo de noche (empieza a las 18:00 o más tarde y no cubre las 24 h). */
export function esNocturno(turno) {
  return !esCompleto(turno) && Number(turno.desde.slice(0, 2)) >= 18
}

/** "24 h", "noche" o "mañana/tarde" según el turno. */
function tipoTurno(turno) {
  if (esCompleto(turno)) return '24 h'
  if (esNocturno(turno)) return 'noche'
  return Number(turno.desde.slice(0, 2)) < 13 ? 'mañana' : 'tarde'
}

/** "8:00 a 8:00 · 24 h", "20:00 a 8:00 · noche" o "8:00 a 13:00 · mañana" */
export function textoHorarioCorto(turno) {
  return `${horaCorta(turno.desde)} a ${horaCorta(turno.hasta)} · ${tipoTurno(turno)}`
}

/**
 * Estado del turno en un momento dado.
 * Devuelve { estado: 'abierta' | 'abre' | 'cerrada', texto }
 */
export function estadoTurno(turno, ahora) {
  const { inicio, fin } = intervaloTurno(turno)
  if (ahora >= inicio && ahora < fin) return { estado: 'abierta', texto: 'Abierta ahora' }
  if (ahora < inicio) return { estado: 'abre', texto: `Abre ${horaCorta(turno.desde)}` }
  return { estado: 'cerrada', texto: `Cerrada desde las ${horaCorta(turno.hasta)}` }
}

/** "De turno hoy 8:00 a mañana 8:00 · 24 h" / "Turno noche: hoy 20:00 a mañana 8:00" */
export function textoTurnoLargo(turno, ahora) {
  const { inicio, fin } = intervaloTurno(turno)
  const hoy = aISO(ahora)
  const nombreDia = (fecha) => {
    const iso = aISO(fecha)
    if (iso === hoy) return 'hoy'
    const manana = new Date(ahora)
    manana.setDate(manana.getDate() + 1)
    if (iso === aISO(manana)) return 'mañana'
    const ayer = new Date(ahora)
    ayer.setDate(ayer.getDate() - 1)
    if (iso === aISO(ayer)) return 'ayer'
    return fecha.toLocaleDateString('es-AR', { weekday: 'long' })
  }
  const finDistintoDia = aISO(inicio) !== aISO(fin)
  const tramo = finDistintoDia
    ? `${nombreDia(inicio)} ${horaCorta(turno.desde)} a ${nombreDia(fin)} ${horaCorta(turno.hasta)}`
    : `${nombreDia(inicio)} de ${horaCorta(turno.desde)} a ${horaCorta(turno.hasta)}`
  if (esCompleto(turno)) return `De turno ${tramo} · 24 h`
  if (esNocturno(turno)) return `Turno noche: ${tramo}`
  return `De turno ${tramo}`
}

/**
 * Turnos que importan "hoy": los que empiezan hoy y los de ayer que todavía no terminaron
 * (ej: a las 3 de la mañana sigue el turno que empezó ayer a las 8).
 */
export function turnosVigentes(turnos, ahora) {
  const hoy = aISO(ahora)
  return turnos.filter((turno) => {
    if (turno.fecha === hoy) return true
    return intervaloTurno(turno).fin > ahora && intervaloTurno(turno).inicio <= ahora
  })
}
