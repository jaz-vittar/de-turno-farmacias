// Ayudas de formato que comparten las páginas del panel de administración.
import { zonas } from '../datos/zonas.js'

/**
 * Horarios que se pueden elegir al cargar un turno.
 * Al editar un turno con otro horario (ej: 8:00 a 13:00), el formulario lo suma como tercera opción.
 */
export const horariosTurno = [
  { valor: '08:00-08:00', etiqueta: '24 h' },
  { valor: '20:00-08:00', etiqueta: 'Noche 20 a 8' },
]

/** "08:00" -> "8:00" */
export const horaCorta = (hora) => hora.replace(/^0(\d)/, '$1')

/** { desde: '08:00', hasta: '08:00' } -> "8:00 a 8:00" */
export const textoHorario = ({ desde, hasta }) => `${horaCorta(desde)} a ${horaCorta(hasta)}`

/** Datos de la zona (etiqueta, variante de insignia) a partir de su valor. */
export const zonaDe = (valor) => zonas.find((z) => z.valor === valor) ?? { etiqueta: 'Sin zona', insignia: 'cerrada' }

/** "María José" -> "MJ" */
export function iniciales(nombre = '') {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((palabra) => palabra[0].toUpperCase())
    .join('')
}

const formatoDiaMes = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long' })

/** "Semana del 17 al 23 de diciembre" (o "del 28 de diciembre al 3 de enero" si cambia el mes) */
export function textoSemana(inicio, fin) {
  if (inicio.getMonth() === fin.getMonth()) return `Semana del ${inicio.getDate()} al ${formatoDiaMes.format(fin)}`
  return `Semana del ${formatoDiaMes.format(inicio)} al ${formatoDiaMes.format(fin)}`
}

/** Desplaza la pantalla hasta el elemento (sin animación si la persona la desactivó). */
export function llevarA(elemento) {
  if (!elemento) return
  const sinMovimiento = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  elemento.scrollIntoView({ behavior: sinMovimiento ? 'auto' : 'smooth', block: 'start' })
}
