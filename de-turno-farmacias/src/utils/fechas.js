/** "2026-12-16" -> Date en hora local (new Date("2026-12-16") la toma en UTC y corre el día). */
export function desdeISO(iso) {
  const [anio, mes, dia] = iso.split('-').map(Number)
  return new Date(anio, mes - 1, dia)
}

/** Date -> "2026-12-16" */
export function aISO(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${fecha.getFullYear()}-${mes}-${dia}`
}

const formatoDiaSemana = new Intl.DateTimeFormat('es-AR', { weekday: 'short' })
const formatoLargo = new Intl.DateTimeFormat('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
const formatoCorto = new Intl.DateTimeFormat('es-AR', { weekday: 'short', day: '2-digit', month: '2-digit' })

/** "mié" */
export function diaCorto(fecha) {
  return formatoDiaSemana.format(fecha).replace('.', '')
}

/** "miércoles, 16 de diciembre" */
export function fechaLarga(fecha) {
  return formatoLargo.format(fecha)
}

/** "mié 16/12" */
export function fechaCorta(fecha) {
  return formatoCorto.format(fecha).replace('.', '').replace(',', '')
}
