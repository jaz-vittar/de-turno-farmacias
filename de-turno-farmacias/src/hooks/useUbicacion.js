import { useState } from 'react'

/**
 * Pide la ubicación del celular solo cuando se llama a `pedir()` (nunca al cargar la página).
 * estado: inactivo | buscando | ok | denegada | error
 */
export default function useUbicacion() {
  const [posicion, setPosicion] = useState(null)
  const [estado, setEstado] = useState('inactivo')

  function pedir() {
    if (!('geolocation' in navigator)) {
      setEstado('error')
      return
    }
    setEstado('buscando')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosicion({ lat: coords.latitude, lng: coords.longitude })
        setEstado('ok')
      },
      (error) => setEstado(error.code === error.PERMISSION_DENIED ? 'denegada' : 'error'),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    )
  }

  return { posicion, estado, pedir }
}
