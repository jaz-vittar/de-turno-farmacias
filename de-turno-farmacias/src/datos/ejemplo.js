// DATOS DE EJEMPLO para el prototipo: farmacias, teléfonos y coordenadas inventados.
// Se reemplazan por la API cuando esté el backend (ver src/servicios/turnos.js).
import { aISO } from '../utils/fechas.js'

export const farmaciasEjemplo = [
  {
    id: 'plaza',
    nombre: 'Farmacia Plaza',
    direccion: '24 de Septiembre 650',
    barrio: 'Centro',
    zona: 'capital',
    telefono: '0381 555-0101',
    whatsapp: '5493815550101',
    horarioHabitual: 'Lun a sáb · 8:00 a 22:00',
    lat: -26.8262,
    lng: -65.2108,
  },
  {
    id: 'mate-de-luna',
    nombre: 'Farmacia Mate de Luna',
    direccion: 'Av. Mate de Luna 2150',
    barrio: 'Barrio Oeste',
    zona: 'capital',
    telefono: '0381 555-0102',
    whatsapp: '5493815550102',
    horarioHabitual: 'Lun a vie · 8:30 a 21:00',
    lat: -26.8262,
    lng: -65.2235,
  },
  {
    id: 'parque',
    nombre: 'Farmacia del Parque',
    direccion: 'Av. Soldati 380',
    barrio: 'Parque 9 de Julio',
    zona: 'capital',
    telefono: '0381 555-0103',
    whatsapp: '5493815550103',
    horarioHabitual: 'Lun a sáb · 8:00 a 21:30',
    lat: -26.8338,
    lng: -65.1952,
  },
  {
    id: 'norte',
    nombre: 'Farmacia Norte',
    direccion: 'Av. Sarmiento 1020',
    barrio: 'Barrio Norte',
    zona: 'capital',
    telefono: '0381 555-0104',
    whatsapp: '5493815550104',
    horarioHabitual: 'Lun a sáb · 8:00 a 22:00',
    lat: -26.8185,
    lng: -65.2052,
  },
  {
    id: 'aconquija',
    nombre: 'Farmacia Aconquija',
    direccion: 'Av. Aconquija 1250',
    barrio: 'Yerba Buena',
    zona: 'yerba-buena',
    telefono: '0381 555-0105',
    whatsapp: '5493815550105',
    horarioHabitual: 'Todos los días · 8:00 a 23:00',
    lat: -26.8155,
    lng: -65.2665,
  },
  {
    id: 'san-javier',
    nombre: 'Farmacia San Javier',
    direccion: 'Av. Perón 1600',
    barrio: 'Yerba Buena',
    zona: 'yerba-buena',
    telefono: '0381 555-0106',
    whatsapp: '5493815550106',
    horarioHabitual: 'Lun a sáb · 9:00 a 21:00',
    lat: -26.8098,
    lng: -65.2810,
  },
  {
    id: 'tafi',
    nombre: 'Farmacia Tafí',
    direccion: 'Av. Alem 420',
    barrio: 'Tafí Viejo',
    zona: 'tafi-viejo',
    telefono: '0381 555-0107',
    whatsapp: '5493815550107',
    horarioHabitual: 'Lun a sáb · 8:00 a 21:00',
    lat: -26.7325,
    lng: -65.2595,
  },
  {
    id: 'la-banda',
    nombre: 'Farmacia La Banda',
    direccion: 'Av. Independencia 820',
    barrio: 'Banda del Río Salí',
    zona: 'banda',
    telefono: '0381 555-0108',
    whatsapp: '5493815550108',
    horarioHabitual: 'Lun a sáb · 8:00 a 21:00',
    lat: -26.8255,
    lng: -65.1705,
  },
]

const NOCHE = { desde: '20:00', hasta: '08:00' }
const MANANA = { desde: '08:00', hasta: '13:00' }
const DIA_COMPLETO = { desde: '08:00', hasta: '08:00' }

// Tipo de turno de cada farmacia de ejemplo (para que se vean todos los estados)
const horarioPorFarmacia = {
  'mate-de-luna': NOCHE,
  'san-javier': NOCHE,
  norte: MANANA,
  tafi: MANANA,
}

/** Arma `dias` días de turnos a partir de `desde`, para que el prototipo siempre tenga datos. */
export function turnosEjemplo(desde = new Date(), dias = 8) {
  const hoy = aISO(new Date())
  const turnos = []
  for (let i = 0; i < dias; i++) {
    const fecha = new Date(desde)
    fecha.setDate(fecha.getDate() + i)
    const iso = aISO(fecha)

    farmaciasEjemplo.forEach((farmacia, indice) => {
      // Hoy están todas; los otros días rota un grupo
      if (iso !== hoy && (indice + i) % 3 === 0) return
      turnos.push({ farmaciaId: farmacia.id, fecha: iso, ...(horarioPorFarmacia[farmacia.id] ?? DIA_COMPLETO) })
    })
  }
  return turnos
}
