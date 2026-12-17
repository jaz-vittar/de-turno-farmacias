// "Mi perfil" del panel: datos personales, avisos, sesiones abiertas, actividad y equipo.
// SOLO PROTOTIPO: todo vive en memoria y vuelve a los datos de ejemplo al recargar.
// Cada función indica en su TODO el pedido a la API que la reemplaza.
import { actualizarSesion } from './auth.js'

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms))

/** Permisos posibles de una cuenta, con la variante de <Insignia> con la que se muestran. */
export const permisos = [
  { valor: 'admin', etiqueta: 'Administración', insignia: 'horario' },
  { valor: 'carga', etiqueta: 'Carga de turnos', insignia: 'zona' },
  { valor: 'farmacia', etiqueta: 'Farmacia', insignia: 'noche' },
]

let avisos = { sinTurno: true, sumarse: true, resumen: false }

let sesiones = [
  { id: 'actual', dispositivo: null, lugar: 'San Miguel de Tucumán', cuando: 'ahora', actual: true },
  { id: 'safari', dispositivo: 'Safari en celular', lugar: 'San Miguel de Tucumán', cuando: 'hace 2 días' },
]

const actividad = [
  { id: 1, texto: 'Verificaste Farmacia Aconquija', cuando: 'Hoy, 16:52' },
  { id: 2, texto: 'Cargaste 5 turnos del miércoles 16/12', cuando: 'Hoy, 09:10' },
  { id: 3, texto: 'Importaste el cronograma de diciembre', cuando: 'Lun 14/12, 18:30' },
  { id: 4, texto: 'Ingreso desde un celular nuevo', cuando: 'Lun 14/12, 08:05', seguridad: true },
]

let equipo = [
  { email: 'equipo@ejemplo.com', permiso: 'admin', estado: 'activo', ultimoIngreso: 'hoy' },
  { email: 'carga@ejemplo.com', permiso: 'carga', estado: 'activo', ultimoIngreso: 'ayer' },
  { email: 'farmacia@ejemplo.com', permiso: 'farmacia', estado: 'activo', ultimoIngreso: 'hace 3 días' },
]

/** "Chrome en computadora", a partir del navegador desde el que se entra. */
function describirEsteDispositivo() {
  const agente = navigator.userAgent
  const navegador = /Edg\//.test(agente)
    ? 'Edge'
    : /Firefox\//.test(agente)
      ? 'Firefox'
      : /Chrome\//.test(agente)
        ? 'Chrome'
        : /Safari\//.test(agente)
          ? 'Safari'
          : 'Navegador'
  const celular = navigator.userAgentData?.mobile ?? /Mobi|Android|iPhone/i.test(agente)
  return `${navegador} en ${celular ? 'celular' : 'computadora'}`
}

// ---- Datos personales ----

/** TODO: PUT /api/perfil */
export async function guardarDatosPersonales(emailAnterior, { nombre, email, telefono }) {
  await esperar(400)
  if (email !== emailAnterior && equipo.some((m) => m.email === email)) {
    throw new Error('Ese email ya lo usa otra persona del equipo.')
  }
  cambiarEquipo(equipo.map((m) => (m.email === emailAnterior ? { ...m, email } : m)))
  actualizarSesion({ nombre, email, telefono })
}

// ---- Avisos por email ----

export const leerAvisos = () => avisos

/** TODO: PUT /api/perfil/avisos */
export async function guardarAvisos(nuevos) {
  await esperar(250)
  avisos = nuevos
  return avisos
}

// ---- Sesiones abiertas ----

export const leerSesiones = () =>
  sesiones.map((s) => (s.actual ? { ...s, dispositivo: describirEsteDispositivo() } : s))

/** Cierra la sesión en otro dispositivo. TODO: DELETE /api/sesiones/:id */
export async function cerrarSesionRemota(id) {
  await esperar(300)
  sesiones = sesiones.filter((s) => s.id !== id)
  return leerSesiones()
}

// ---- Actividad ----

/** Lo último que hizo la persona en el panel. TODO: GET /api/perfil/actividad */
export const leerActividad = () => actividad

// ---- Equipo y permisos ----

const oyentesEquipo = new Set()

export const leerEquipo = () => equipo

export function suscribirEquipo(avisar) {
  oyentesEquipo.add(avisar)
  return () => oyentesEquipo.delete(avisar)
}

function cambiarEquipo(nuevo) {
  equipo = nuevo
  oyentesEquipo.forEach((avisar) => avisar())
  return equipo
}

/** TODO: POST /api/equipo/invitaciones (le llega un email para crear su contraseña) */
export async function invitarMiembro({ email, permiso }) {
  await esperar(400)
  if (equipo.some((m) => m.email === email)) throw new Error('Ese email ya es parte del equipo.')
  return cambiarEquipo([...equipo, { email, permiso, estado: 'invitado' }])
}

/** TODO: PUT /api/equipo/:email */
export async function guardarMiembro(emailAnterior, cambios) {
  await esperar(300)
  if (cambios.email !== emailAnterior && equipo.some((m) => m.email === cambios.email)) {
    throw new Error('Ese email ya es parte del equipo.')
  }
  return cambiarEquipo(equipo.map((m) => (m.email === emailAnterior ? { ...m, ...cambios } : m)))
}

/** TODO: DELETE /api/equipo/:email */
export async function quitarAcceso(email) {
  await esperar(300)
  const indice = equipo.findIndex((m) => m.email === email)
  const quitado = equipo[indice]
  cambiarEquipo(equipo.filter((m) => m.email !== email))
  return { quitado, indice }
}

/** Vuelve a poner a alguien quitado (botón "Deshacer"). TODO: POST /api/equipo */
export async function restaurarMiembro(miembro, indice) {
  await esperar(200)
  if (equipo.some((m) => m.email === miembro.email)) return equipo
  return cambiarEquipo([...equipo.slice(0, indice), miembro, ...equipo.slice(indice)])
}
