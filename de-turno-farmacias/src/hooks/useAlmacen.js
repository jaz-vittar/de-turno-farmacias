import { useSyncExternalStore } from 'react'
import { leerAlmacen, suscribirAlmacen } from '../servicios/almacen.js'

/**
 * { farmacias, turnos } actualizados al instante cuando el panel cambia algo.
 * SOLO PROTOTIPO: con backend, el panel pide los datos a la API y los vuelve a pedir después de guardar.
 */
export default function useAlmacen() {
  return useSyncExternalStore(suscribirAlmacen, leerAlmacen, leerAlmacen)
}
