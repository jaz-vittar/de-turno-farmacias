// Ingreso al panel de administración.
//
// SOLO PROTOTIPO: simula el ingreso con cuentas de prueba porque todavía no hay backend.
// Estas cuentas NO se muestran en la pantalla, pero sí quedan en el código del sitio:
// antes de publicar, reemplazar todo esto por el pedido real al backend
// (POST /api/auth/login), que es quien valida la contraseña, limita los intentos y crea la sesión
// (idealmente con una cookie httpOnly, no guardada en el navegador como acá).
//   Con permiso: equipo@ejemplo.com · Sin permiso: farmacia@ejemplo.com · Contraseña: turnos2026

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms))

const cuentasDePrueba = {
  'equipo@ejemplo.com': { nombre: 'María José', permisoPanel: true },
  'farmacia@ejemplo.com': { nombre: 'Farmacia de prueba', permisoPanel: false },
}
const CONTRASENA_DE_PRUEBA = 'turnos2026'

/**
 * Devuelve { ok: true, usuario: { email, nombre } } o { ok: false, motivo: 'credenciales' | 'sin-permiso' }.
 * recordar: mantener la sesión en este equipo (lo resuelve el backend con la duración de la sesión).
 */
export async function iniciarSesion({ email, contrasena }) {
  await esperar(500)
  const limpio = email.trim().toLowerCase()
  const cuenta = cuentasDePrueba[limpio]
  if (!cuenta || contrasena !== CONTRASENA_DE_PRUEBA) return { ok: false, motivo: 'credenciales' }
  if (!cuenta.permisoPanel) return { ok: false, motivo: 'sin-permiso' }
  return { ok: true, usuario: { email: limpio, nombre: cuenta.nombre } }
}

/**
 * Pide el link para crear una contraseña nueva (vence en 30 minutos).
 * Siempre responde igual, exista o no la cuenta, para no revelar qué emails son del equipo.
 * TODO: POST /api/auth/recuperar
 */
export async function pedirRecuperacion({ email }) {
  await esperar(500)
  return { ok: true, email: email.trim().toLowerCase() }
}

// ---- Sesión ----------------------------------------------------------------
// "Recordarme" guarda la sesión en localStorage (queda al cerrar el navegador);
// si no, en sessionStorage (se borra al cerrar la pestaña).

const CLAVE_SESION = 'deTurno:sesion'
const oyentes = new Set()

function leerSesionGuardada() {
  for (const almacenamiento of [sessionStorage, localStorage]) {
    try {
      const valor = JSON.parse(almacenamiento.getItem(CLAVE_SESION))
      if (valor?.email) return valor
    } catch {
      // sin almacenamiento o dato roto: se ignora
    }
  }
  return null
}

let sesionActual = leerSesionGuardada()

function avisarCambio() {
  oyentes.forEach((avisar) => avisar())
}

export function obtenerSesion() {
  return sesionActual
}

export function suscribirSesion(avisar) {
  oyentes.add(avisar)
  return () => oyentes.delete(avisar)
}

export function guardarSesion(usuario, recordar) {
  try {
    ;(recordar ? localStorage : sessionStorage).setItem(CLAVE_SESION, JSON.stringify(usuario))
  } catch {
    // sin almacenamiento: la sesión dura mientras esté abierta la página
  }
  sesionActual = usuario
  avisarCambio()
}

/** TODO: POST /api/auth/logout */
export function cerrarSesion() {
  for (const almacenamiento of [sessionStorage, localStorage]) {
    try {
      almacenamiento.removeItem(CLAVE_SESION)
    } catch {
      // nada que borrar
    }
  }
  sesionActual = null
  avisarCambio()
}
