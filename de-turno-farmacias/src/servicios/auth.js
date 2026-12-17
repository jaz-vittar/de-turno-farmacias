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
  'equipo@ejemplo.com': {
    nombre: 'María José',
    permisoPanel: true,
    cargo: 'Administradora',
    permiso: 'admin',
    desde: '2026-11-03',
  },
  'farmacia@ejemplo.com': { nombre: 'Farmacia de prueba', permisoPanel: false },
}
// Se puede cambiar desde "Mi perfil" (solo mientras la página esté abierta)
let contrasenaDePrueba = 'turnos2026'

/**
 * Devuelve { ok: true, usuario: { email, nombre } } o { ok: false, motivo: 'credenciales' | 'sin-permiso' }.
 * recordar: mantener la sesión en este equipo (lo resuelve el backend con la duración de la sesión).
 */
export async function iniciarSesion({ email, contrasena }) {
  await esperar(500)
  const limpio = email.trim().toLowerCase()
  const cuenta = cuentasDePrueba[limpio]
  if (!cuenta || contrasena !== contrasenaDePrueba) return { ok: false, motivo: 'credenciales' }
  if (!cuenta.permisoPanel) return { ok: false, motivo: 'sin-permiso' }
  const { nombre, cargo, permiso, desde } = cuenta
  return { ok: true, usuario: { email: limpio, nombre, telefono: '', cargo, permiso, desde } }
}

/**
 * Cambia la contraseña. Devuelve { ok: true } o { ok: false, motivo: 'actual' } si la actual no coincide.
 * TODO: POST /api/auth/contrasena
 */
export async function cambiarContrasena({ actual, nueva }) {
  await esperar(500)
  if (actual !== contrasenaDePrueba) return { ok: false, motivo: 'actual' }
  contrasenaDePrueba = nueva
  return { ok: true }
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

/**
 * Crea la contraseña nueva con el token del link del email (recuperar acceso o invitación al equipo).
 * Devuelve { ok: true } o { ok: false, motivo: 'token-vencido' | 'token-invalido' }.
 * Prototipo: cualquier token sirve, salvo "vencido" e "invalido", que simulan esos errores.
 * TODO: POST /api/auth/restablecer
 */
export async function restablecerContrasena({ token, nueva }) {
  await esperar(500)
  if (token === 'vencido') return { ok: false, motivo: 'token-vencido' }
  if (!token || token === 'invalido') return { ok: false, motivo: 'token-invalido' }
  contrasenaDePrueba = nueva
  return { ok: true }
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

/** Actualiza los datos de la sesión (ej: después de cambiar el nombre en "Mi perfil"). */
export function actualizarSesion(cambios) {
  if (!sesionActual) return
  const nueva = { ...sesionActual, ...cambios }
  // Prototipo: si cambió el email, la cuenta de prueba pasa a ingresar con el nuevo
  const cuenta = cuentasDePrueba[sesionActual.email]
  if (cuenta) {
    delete cuentasDePrueba[sesionActual.email]
    cuentasDePrueba[nueva.email] = { ...cuenta, nombre: nueva.nombre }
  }
  for (const almacenamiento of [sessionStorage, localStorage]) {
    try {
      if (almacenamiento.getItem(CLAVE_SESION)) almacenamiento.setItem(CLAVE_SESION, JSON.stringify(nueva))
    } catch {
      // sin almacenamiento: queda solo en memoria
    }
  }
  sesionActual = nueva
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
