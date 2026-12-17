// Acceso a datos de farmacias y turnos.
// Por ahora devuelve datos de ejemplo; cuando esté el backend, estas funciones hacen fetch a la API
// y el resto del front no cambia (mientras la forma de los datos sea la misma).
import { farmaciasEjemplo, turnosEjemplo } from '../datos/ejemplo.js'

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms))

async function cargarTurnos() {
  await esperar(250) // simula la demora de la red
  const ayer = new Date()
  ayer.setDate(ayer.getDate() - 1)
  return { farmacias: farmaciasEjemplo, turnos: turnosEjemplo(ayer) }
}

// Se pide una sola vez aunque lo usen varias partes de la página (inicio, "Tus guardadas"...)
let pedidoEnCurso = null

/**
 * Devuelve { farmacias, turnos } desde ayer (por los turnos que siguen de madrugada) hasta 7 días adelante.
 * farmacia: { id, nombre, direccion, barrio, zona, telefono, whatsapp?, horarioHabitual, lat, lng }
 * turno: { farmaciaId, fecha: 'AAAA-MM-DD', desde: 'HH:MM', hasta: 'HH:MM' }
 * forzar: vuelve a pedir aunque ya haya datos (ej: botón Reintentar).
 */
export function obtenerTurnos({ forzar = false } = {}) {
  if (!pedidoEnCurso || forzar) {
    pedidoEnCurso = cargarTurnos().catch((error) => {
      pedidoEnCurso = null
      throw error
    })
  }
  return pedidoEnCurso
}

/** Pedido de una farmacia para sumarse. TODO: enviar al backend. */
export async function enviarSolicitudFarmacia({ nombre, telefono }) {
  await esperar(400)
  return { ok: true, nombre, telefono }
}
