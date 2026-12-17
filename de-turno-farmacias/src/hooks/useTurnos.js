import { useCallback, useEffect, useState } from 'react'
import { obtenerTurnos } from '../servicios/turnos.js'

/** Carga farmacias y turnos. Devuelve { datos, estado: 'cargando' | 'listo' | 'error', reintentar }. */
export default function useTurnos() {
  const [datos, setDatos] = useState(null)
  const [estado, setEstado] = useState('cargando')
  const [intento, setIntento] = useState(0)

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
  }, [intento])

  const reintentar = useCallback(() => {
    setEstado('cargando')
    setIntento((n) => n + 1)
  }, [])

  return { datos, estado, reintentar }
}
