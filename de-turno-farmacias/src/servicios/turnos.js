// Acceso a datos de farmacias y turnos para el sitio público.
// Por ahora lee del almacén en memoria del prototipo; cuando esté el backend, estas funciones
// hacen fetch a la API y el resto del front no cambia (mientras la forma de los datos sea la misma).
import { leerAlmacen, suscribirAlmacen } from './almacen.js'

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms))

// La última respuesta queda guardada en el navegador: sin señal se muestra esa.
// Alcanza para varios días, porque trae los turnos de las próximas dos semanas.
const CLAVE_GUARDADOS = 'deTurno:turnos'

function guardarCopia(datos) {
  try {
    localStorage.setItem(CLAVE_GUARDADOS, JSON.stringify(datos))
  } catch {
    // sin almacenamiento o lleno: sin copia para usar sin señal
  }
}

function leerCopia() {
  try {
    const copia = JSON.parse(localStorage.getItem(CLAVE_GUARDADOS))
    return Array.isArray(copia?.farmacias) && Array.isArray(copia?.turnos) ? copia : null
  } catch {
    return null
  }
}

async function pedirAlServidor() {
  // TODO: fetch(`/api/turnos?desde=${ayer}&hasta=${hoy + 14 días}`), con un límite de espera
  // (con mala señal, mejor mostrar enseguida lo guardado que dejar la pantalla cargando).
  await esperar(250) // simula la demora de la red
  if (!navigator.onLine) throw new Error('Sin conexión') // como fallaría el pedido real
  const { farmacias, turnos } = leerAlmacen()
  return { farmacias, turnos }
}

/**
 * Pide los turnos y guarda una copia. Si falla y hay copia, devuelve la copia con sinConexion: true.
 * guardadoEn: cuándo se trajeron los datos (milisegundos), para el cartel "Sin conexión · datos de las 16:40".
 */
async function cargarTurnos() {
  try {
    const datos = { ...(await pedirAlServidor()), guardadoEn: Date.now() }
    guardarCopia(datos)
    return { ...datos, sinConexion: false }
  } catch (error) {
    const copia = leerCopia()
    if (copia) return { ...copia, sinConexion: true }
    throw error
  }
}

// Se pide una sola vez aunque lo usen varias partes de la página (inicio, "Tus guardadas"...)
let pedidoEnCurso = null

// Si el panel cambia algo, la próxima vez se vuelve a pedir
suscribirAlmacen(() => {
  pedidoEnCurso = null
})

// Si lo último fue la copia guardada (no había señal), al volver la conexión se pide de nuevo.
// Se registra antes que los componentes, así cuando ellos vuelven a pedir ya no está la copia.
let ultimoSinConexion = false
window.addEventListener('online', () => {
  if (ultimoSinConexion) pedidoEnCurso = null
})

/**
 * Devuelve { farmacias, turnos, guardadoEn, sinConexion } desde ayer (por los turnos que siguen de madrugada) en adelante.
 * farmacia: { id, nombre, direccion, barrio, zona, telefono, whatsapp?, horarioHabitual, lat?, lng?, verificada }
 * turno: { id, farmaciaId, fecha: 'AAAA-MM-DD', desde: 'HH:MM', hasta: 'HH:MM' }
 * forzar: vuelve a pedir aunque ya haya datos (ej: botón Reintentar).
 */
export function obtenerTurnos({ forzar = false } = {}) {
  if (!pedidoEnCurso || forzar) {
    pedidoEnCurso = cargarTurnos().then(
      (datos) => {
        ultimoSinConexion = datos.sinConexion
        return datos
      },
      (error) => {
        pedidoEnCurso = null
        throw error
      },
    )
  }
  return pedidoEnCurso
}

/** Pedido de una farmacia para sumarse. TODO: enviar al backend. */
export async function enviarSolicitudFarmacia({ nombre, zona, telefono }) {
  await esperar(400)
  return { ok: true, nombre, zona, telefono }
}
