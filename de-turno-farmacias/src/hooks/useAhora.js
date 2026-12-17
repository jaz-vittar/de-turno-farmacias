import { useEffect, useState } from 'react'

/** Fecha y hora actuales, actualizadas cada `intervalo` ms (por defecto cada 30 s). */
export default function useAhora(intervalo = 30_000) {
  const [ahora, setAhora] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setAhora(new Date()), intervalo)
    return () => clearInterval(id)
  }, [intervalo])

  return ahora
}
