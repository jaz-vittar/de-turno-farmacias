// Acceso a datos de farmacias y turnos.
// Por ahora devuelve datos de ejemplo; cuando esté el backend, estas funciones hacen fetch a la API
// y el resto del front no cambia (mientras la forma de los datos sea la misma).
import { farmaciasEjemplo, turnosEjemplo } from '../datos/ejemplo.js'

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms))

/**
 * Devuelve { farmacias, turnos } para los próximos 7 días (incluye ayer para los turnos
 * que empezaron ayer y siguen vigentes de madrugada).
 * farmacia: { id, nombre, direccion, barrio, zona, telefono, whatsapp?, horarioHabitual, lat, lng }
 * turno: { farmaciaId, fecha: 'AAAA-MM-DD', desde: 'HH:MM', hasta: 'HH:MM' }
 */
export async function obtenerTurnos() {
  await esperar(250) // simula la demora de la red
  const ayer = new Date()
  ayer.setDate(ayer.getDate() - 1)
  return { farmacias: farmaciasEjemplo, turnos: turnosEjemplo(ayer) }
}

/** Pedido de una farmacia para sumarse. TODO: enviar al backend. */
export async function enviarSolicitudFarmacia({ nombre, telefono }) {
  await esperar(400)
  return { ok: true, nombre, telefono }
}
