import { useSyncExternalStore } from 'react'

// Farmacias favoritas, guardadas en el celular (sin cuenta).
// El estado vive fuera de React para que el encabezado, las tarjetas y la ventana
// "Tus guardadas" muestren siempre lo mismo.
const CLAVE = 'deTurno:guardadas'
const oyentes = new Set()

function leer() {
  try {
    const valor = JSON.parse(localStorage.getItem(CLAVE))
    return Array.isArray(valor) ? valor : []
  } catch {
    return []
  }
}

let guardadasActuales = leer()

function guardar(nuevas) {
  guardadasActuales = nuevas
  try {
    localStorage.setItem(CLAVE, JSON.stringify(nuevas))
  } catch {
    // Sin almacenamiento disponible: quedan solo mientras dure la visita
  }
  oyentes.forEach((avisar) => avisar())
}

function suscribir(avisar) {
  oyentes.add(avisar)
  // Si se guarda en otra pestaña, actualizar esta
  const alCambiarOtraPestana = (evento) => {
    if (evento.key !== CLAVE) return
    guardadasActuales = leer()
    avisar()
  }
  window.addEventListener('storage', alCambiarOtraPestana)
  return () => {
    oyentes.delete(avisar)
    window.removeEventListener('storage', alCambiarOtraPestana)
  }
}

const sinGuardadas = []

/** Devuelve { guardadas, estaGuardada, alternar }. alternar(id) devuelve true si quedó guardada. */
export default function useGuardadas() {
  const guardadas = useSyncExternalStore(suscribir, () => guardadasActuales, () => sinGuardadas)

  const estaGuardada = (id) => guardadas.includes(id)

  function alternar(id) {
    const yaEstaba = guardadasActuales.includes(id)
    guardar(yaEstaba ? guardadasActuales.filter((g) => g !== id) : [...guardadasActuales, id])
    return !yaEstaba
  }

  return { guardadas, estaGuardada, alternar }
}
