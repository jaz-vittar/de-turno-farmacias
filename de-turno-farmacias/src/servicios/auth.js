// Ingreso al panel de administración.
//
// SOLO PROTOTIPO: simula el ingreso con cuentas de prueba porque todavía no hay backend.
// Estas cuentas NO se muestran en la pantalla, pero sí quedan en el código del sitio:
// antes de publicar, reemplazar todo esto por el pedido real al backend
// (POST /api/auth/login), que es quien valida la contraseña, limita los intentos y crea la sesión.
//   Con permiso: equipo@ejemplo.com · Sin permiso: farmacia@ejemplo.com · Contraseña: turnos2026

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms))

const cuentasDePrueba = {
  'equipo@ejemplo.com': { permisoPanel: true },
  'farmacia@ejemplo.com': { permisoPanel: false },
}
const CONTRASENA_DE_PRUEBA = 'turnos2026'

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
 * Devuelve { ok: true, usuario } o { ok: false, motivo: 'credenciales' | 'sin-permiso' }.
 * recordar: mantener la sesión en este equipo (lo resuelve el backend con la duración de la sesión).
 */
export async function iniciarSesion({ email, contrasena, recordar }) {
  await esperar(500)
  const cuenta = cuentasDePrueba[email.trim().toLowerCase()]
  if (!cuenta || contrasena !== CONTRASENA_DE_PRUEBA) return { ok: false, motivo: 'credenciales' }
  if (!cuenta.permisoPanel) return { ok: false, motivo: 'sin-permiso' }
  return { ok: true, usuario: { email: email.trim().toLowerCase() }, recordar }
}
