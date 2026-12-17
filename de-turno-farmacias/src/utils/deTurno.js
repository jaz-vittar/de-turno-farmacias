// Armado de las listas de farmacias de turno que comparten Turnos, Mapa, Calendario y Consultar.
import { feriados } from '../datos/feriados.js'
import { CLAVE_ZONA, zonas } from '../datos/zonas.js'
import { aISO } from './fechas.js'
import { distanciaKm } from './geo.js'
import { esNocturno, estadoTurno, textoHorarioCorto, textoTurnoLargo, turnosVigentes } from './turnos.js'

export const opcionesZona = [{ valor: 'todas', etiqueta: 'Todas' }, ...zonas]
const ordenZona = Object.fromEntries(zonas.map((z, i) => [z.valor, i]))
export const nombreZona = Object.fromEntries(zonas.map((z) => [z.valor, z.etiqueta]))
export const esZonaValida = (valor) => ordenZona[valor] != null

/** Zona con la que arranca un filtro: la de la URL (?zona=), la elegida antes, o "todas". */
export function zonaInicial(parametros) {
  const desdeUrl = parametros?.get('zona')
  if (desdeUrl && esZonaValida(desdeUrl)) return desdeUrl
  try {
    const guardada = localStorage.getItem(CLAVE_ZONA)
    if (guardada && esZonaValida(guardada)) return guardada
  } catch {
    // sin almacenamiento
  }
  return 'todas'
}

// Prioridad cuando una farmacia tiene dos turnos (ayer y hoy)
const prioridadEstado = { abierta: 0, abre: 1, cerrada: 2 }

/**
 * Una fila por farmacia de turno hoy: { farmacia, turno, estado, textoEstado, textoTurno, distancia }.
 * Si tiene dos turnos (ayer y hoy) se muestra el más útil (abierta > abre > cerrada).
 * Orden: por distancia desde `punto`, con las cerradas al final.
 */
export function armarFarmaciasDeTurno(datos, ahora, punto) {
  if (!datos) return []
  const porId = Object.fromEntries(datos.farmacias.map((f) => [f.id, f]))
  const resultado = new Map()

  for (const turno of turnosVigentes(datos.turnos, ahora)) {
    const farmacia = porId[turno.farmaciaId]
    if (!farmacia) continue
    const { estado, texto } = estadoTurno(turno, ahora)
    const anterior = resultado.get(farmacia.id)
    if (anterior && prioridadEstado[anterior.estado] <= prioridadEstado[estado]) continue
    resultado.set(farmacia.id, {
      farmacia,
      turno,
      estado,
      textoEstado: texto,
      textoTurno: textoTurnoLargo(turno, ahora),
      distancia: distanciaKm(punto, farmacia),
    })
  }

  const cerrada = (fila) => (fila.estado === 'cerrada' ? 1 : 0)
  return [...resultado.values()].sort(
    (a, b) => cerrada(a) - cerrada(b) || (a.distancia ?? Infinity) - (b.distancia ?? Infinity) || 0,
  )
}

/**
 * Turnos de un día para el calendario, ordenados por zona y nombre:
 * [{ id, farmaciaId, farmacia, direccion, zona, valorZona, horario, nocturno }]
 */
export function filasDelDia(datos, dia) {
  return (datos?.turnos ?? [])
    .filter((turno) => turno.fecha === dia)
    .map((turno) => ({ turno, farmacia: datos.farmacias.find((f) => f.id === turno.farmaciaId) }))
    .filter(({ farmacia }) => farmacia)
    .sort(
      (a, b) =>
        ordenZona[a.farmacia.zona] - ordenZona[b.farmacia.zona] || a.farmacia.nombre.localeCompare(b.farmacia.nombre),
    )
    .map(({ turno, farmacia }) => ({
      id: `${farmacia.id}-${turno.fecha}`,
      farmaciaId: farmacia.id,
      farmacia: farmacia.nombre,
      direccion: farmacia.direccion,
      zona: nombreZona[farmacia.zona],
      valorZona: farmacia.zona,
      horario: textoHorarioCorto(turno),
      nocturno: esNocturno(turno),
    }))
}

/** Cuántos días muestra el calendario (en computadora y en el celular). */
export const DIAS_CALENDARIO = 14

/** Días del calendario desde hoy, con el nombre del feriado si lo hay. */
export function diasCalendario(ahora) {
  return Array.from({ length: DIAS_CALENDARIO }, (_, i) => {
    const fecha = new Date(ahora)
    fecha.setDate(fecha.getDate() + i)
    const iso = aISO(fecha)
    return { fecha: iso, feriado: feriados.find((f) => f.fecha === iso)?.nombre }
  })
}
