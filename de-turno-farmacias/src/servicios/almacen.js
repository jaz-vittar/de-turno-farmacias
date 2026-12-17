// SOLO PROTOTIPO: "base de datos" en memoria que comparten el sitio público y el panel.
// Lo que se cambia en el panel se ve enseguida en el sitio. Al recargar la página vuelve a
// los datos de ejemplo. Cuando esté el backend, este archivo desaparece: el sitio y el panel
// le piden los datos a la API (ver servicios/turnos.js y servicios/admin.js).
import { farmaciasEjemplo, turnosEjemplo } from '../datos/ejemplo.js'

// Farmacias de ejemplo que todavía no se confirmaron por teléfono
const sinVerificar = new Set(['norte', 'san-javier', 'la-banda'])

function crearInicial() {
  const ayer = new Date()
  ayer.setDate(ayer.getDate() - 1)
  return {
    farmacias: farmaciasEjemplo.map((f) => ({ ...f, verificada: !sinVerificar.has(f.id) })),
    // Ayer + los 14 días del calendario
    turnos: turnosEjemplo(ayer, 16).map((t) => ({ ...t, id: `${t.farmaciaId}-${t.fecha}` })),
  }
}

let estado = crearInicial()
const oyentes = new Set()

export function leerAlmacen() {
  return estado
}

export function suscribirAlmacen(avisar) {
  oyentes.add(avisar)
  return () => oyentes.delete(avisar)
}

/** cambio: (estadoActual) => estadoNuevo. Nunca modificar el estado actual: devolver uno nuevo. */
export function actualizarAlmacen(cambio) {
  estado = cambio(estado)
  oyentes.forEach((avisar) => avisar())
}
