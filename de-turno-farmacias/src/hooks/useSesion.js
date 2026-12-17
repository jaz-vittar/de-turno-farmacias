import { useSyncExternalStore } from 'react'
import { obtenerSesion, suscribirSesion } from '../servicios/auth.js'

/** Usuario con sesión iniciada ({ email, nombre }) o null. */
export default function useSesion() {
  return useSyncExternalStore(suscribirSesion, obtenerSesion, () => null)
}
