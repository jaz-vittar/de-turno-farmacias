import { useCallback, useEffect, useState } from 'react'
import { obtenerTurnos } from '../servicios/turnos.js'

/**
 * Carga farmacias y turnos. Devuelve { datos, estado: 'cargando' | 'listo' | 'error', reintentar }.
 * Sin señal, datos son los últimos guardados (datos.sinConexion = true, datos.guardadoEn = cuándo).
 */
export default function useTurnos() {
  const [datos, setDatos] = useState(null)
  const [estado, setEstado] = useState('cargando')
  const [intento, setIntento] = useState(0) // Reintentar: vuelve a pedir sí o sí
  const [recarga, setRecarga] = useState(0) // volvió la señal: el servicio ya descartó lo guardado

  useEffect(() => {
    let cancelado = false
    obtenerTurnos({ forzar: intento > 0 })
      .then((respuesta) => {
        if (cancelado) return
        setDatos(respuesta)
        setEstado('listo')
      })
      .catch(() => {
        if (!cancelado) setEstado('error')
      })
    return () => {
      cancelado = true
    }
  }, [intento, recarga])

  // Si se mostraban los guardados por falta de señal, al volver la conexión se piden de nuevo
  // (sin pantalla de carga: se siguen viendo los guardados hasta que lleguen los nuevos)
  const usaGuardados = Boolean(datos?.sinConexion)
  useEffect(() => {
    if (!usaGuardados) return undefined
    const alVolver = () => setRecarga((n) => n + 1)
    window.addEventListener('online', alVolver)
    return () => window.removeEventListener('online', alVolver)
  }, [usaGuardados])

  const reintentar = useCallback(() => {
    setEstado('cargando')
    setIntento((n) => n + 1)
  }, [])

  return { datos, estado, reintentar }
}
