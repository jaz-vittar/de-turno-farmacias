import { useEffect, useState } from 'react'

const CLAVE = 'deTurno:guardadas'

function leer() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) ?? []
  } catch {
    return []
  }
}

/** Farmacias favoritas, guardadas en el celular (sin cuenta). Devuelve { guardadas, estaGuardada, alternar }. */
export default function useGuardadas() {
  const [guardadas, setGuardadas] = useState(leer)

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(guardadas))
    } catch {
      // Sin almacenamiento disponible: quedan solo mientras dure la visita
    }
  }, [guardadas])

  const estaGuardada = (id) => guardadas.includes(id)

  /** Devuelve true si quedó guardada, false si se sacó. */
  function alternar(id) {
    const yaEstaba = guardadas.includes(id)
    setGuardadas((actuales) => (yaEstaba ? actuales.filter((g) => g !== id) : [...actuales, id]))
    return !yaEstaba
  }

  return { guardadas, estaGuardada, alternar }
}
