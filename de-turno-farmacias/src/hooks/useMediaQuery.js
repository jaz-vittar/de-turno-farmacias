import { useCallback, useSyncExternalStore } from 'react'

/** true si la media query se cumple, ej: useMediaQuery('(min-width: 768px)') */
export default function useMediaQuery(consulta) {
  const suscribir = useCallback(
    (avisar) => {
      const lista = window.matchMedia(consulta)
      lista.addEventListener('change', avisar)
      return () => lista.removeEventListener('change', avisar)
    },
    [consulta],
  )

  return useSyncExternalStore(
    suscribir,
    () => window.matchMedia(consulta).matches,
    () => false,
  )
}
