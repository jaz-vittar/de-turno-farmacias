// Operaciones del panel de administración.
// SOLO PROTOTIPO: trabajan sobre el almacén en memoria. Cuando esté el backend, cada función
// pasa a ser un pedido a la API (indicado en cada TODO) y la pantalla no cambia.
import { zonas } from '../datos/zonas.js'
import { aISO, desdeISO, fechaCorta } from '../utils/fechas.js'
import { actualizarAlmacen, leerAlmacen } from './almacen.js'

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms))

const nombreFarmacia = (id) => leerAlmacen().farmacias.find((f) => f.id === id)?.nombre ?? 'Esa farmacia'

/**
 * Crea o modifica un turno. turno: { id?, fecha, farmaciaId, desde, hasta }
 * Falla si la farmacia ya tiene turno ese día. TODO: POST /api/turnos o PUT /api/turnos/:id
 */
export async function guardarTurno(turno) {
  await esperar(250)
  const repetido = leerAlmacen().turnos.find(
    (t) => t.farmaciaId === turno.farmaciaId && t.fecha === turno.fecha && t.id !== turno.id,
  )
  if (repetido) {
    throw new Error(`${nombreFarmacia(turno.farmaciaId)} ya tiene turno el ${fechaCorta(desdeISO(turno.fecha))}.`)
  }

  const guardado = { ...turno, id: turno.id ?? `${turno.farmaciaId}-${turno.fecha}-${Date.now()}` }
  actualizarAlmacen((estado) => ({
    ...estado,
    turnos: turno.id ? estado.turnos.map((t) => (t.id === turno.id ? guardado : t)) : [...estado.turnos, guardado],
  }))
  return guardado
}

/** TODO: DELETE /api/turnos/:id */
export async function quitarTurno(id) {
  await esperar(150)
  actualizarAlmacen((estado) => ({ ...estado, turnos: estado.turnos.filter((t) => t.id !== id) }))
}

/** Vuelve a poner un turno quitado (botón "Deshacer"). TODO: POST /api/turnos */
export async function restaurarTurno(turno) {
  await esperar(150)
  actualizarAlmacen((estado) =>
    estado.turnos.some((t) => t.id === turno.id) ? estado : { ...estado, turnos: [...estado.turnos, turno] },
  )
}

/**
 * Crea o modifica una farmacia. La ubicación en el mapa (lat, lng) la calcula el backend
 * a partir de la dirección (geocodificación); mientras tanto, las nuevas no aparecen en el mapa.
 * TODO: POST /api/farmacias o PUT /api/farmacias/:id
 */
export async function guardarFarmacia(farmacia) {
  await esperar(250)
  const zona = zonas.find((z) => z.valor === farmacia.zona)
  const existente = leerAlmacen().farmacias.find((f) => f.id === farmacia.id)
  const cambioDireccion = existente && existente.direccion !== farmacia.direccion

  const guardada = {
    ...existente,
    ...farmacia,
    id: farmacia.id ?? `farmacia-${Date.now()}`,
    barrio: existente && !cambioDireccion ? existente.barrio : zona?.etiqueta,
    // Si cambió la dirección, la ubicación vieja ya no sirve hasta que se vuelva a calcular
    lat: cambioDireccion ? null : existente?.lat ?? null,
    lng: cambioDireccion ? null : existente?.lng ?? null,
  }

  actualizarAlmacen((estado) => ({
    ...estado,
    farmacias: existente
      ? estado.farmacias.map((f) => (f.id === guardada.id ? guardada : f))
      : [...estado.farmacias, guardada],
  }))
  return guardada
}

/** Elimina la farmacia y sus turnos. TODO: DELETE /api/farmacias/:id */
export async function eliminarFarmacia(id) {
  await esperar(250)
  actualizarAlmacen((estado) => ({
    farmacias: estado.farmacias.filter((f) => f.id !== id),
    turnos: estado.turnos.filter((t) => t.farmaciaId !== id),
  }))
}

/**
 * Lee el PDF del cronograma y devuelve los turnos encontrados, sin publicarlos.
 * SOLO PROTOTIPO: no lee el archivo de verdad; arma una propuesta para la semana siguiente
 * a la última cargada, para poder probar la vista previa. TODO: POST /api/importar (multipart)
 */
export async function leerCronogramaPdf(archivo) {
  await esperar(1200)
  if (!archivo) throw new Error('No llegó ningún archivo.')

  const { farmacias, turnos } = leerAlmacen()
  const ultima = turnos.reduce((max, t) => (t.fecha > max ? t.fecha : max), aISO(new Date()))
  const propuesta = []
  for (let i = 1; i <= 7; i++) {
    const fecha = desdeISO(ultima)
    fecha.setDate(fecha.getDate() + i)
    const iso = aISO(fecha)
    farmacias.forEach((farmacia, indice) => {
      if ((indice + i) % 2 === 0) return
      propuesta.push({ id: `${farmacia.id}-${iso}`, farmaciaId: farmacia.id, fecha: iso, desde: '08:00', hasta: '08:00' })
    })
  }
  return propuesta
}

/** Publica los turnos leídos del PDF, salteando los que ya estaban. Devuelve cuántos se agregaron. TODO: POST /api/turnos/lote */
export async function publicarTurnos(lista) {
  await esperar(400)
  let agregados = 0
  actualizarAlmacen((estado) => {
    const existentes = new Set(estado.turnos.map((t) => `${t.farmaciaId}|${t.fecha}`))
    const nuevos = lista.filter((t) => !existentes.has(`${t.farmaciaId}|${t.fecha}`))
    agregados = nuevos.length
    return { ...estado, turnos: [...estado.turnos, ...nuevos] }
  })
  return agregados
}
