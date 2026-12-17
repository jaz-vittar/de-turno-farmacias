import { useCallback, useRef } from 'react'

// Borde verde lima pálido (el mismo del formulario mientras se edita) que dura unos segundos y se apaga solo.
// Va en colores fijos porque la animación no lee las variables de CSS en todos los navegadores.
const LIMA_PALIDO = 'rgb(214 241 150)'
const BORDE = '#E6E4D6' // var(--borde)

const cuadros = [
  { borderColor: LIMA_PALIDO, boxShadow: `0 0 0 3px ${LIMA_PALIDO}` },
  { borderColor: LIMA_PALIDO, boxShadow: `0 0 0 3px ${LIMA_PALIDO}`, offset: 0.7 },
  { borderColor: BORDE, boxShadow: '0 0 0 0 rgb(214 241 150 / 0)' },
]

/**
 * Para llamar la atención sobre un formulario (ej: al tocar "Cargar turno").
 * Devuelve [ref, destellar]: poné el ref en el elemento y llamá destellar() para encenderlo.
 */
export default function useDestello(duracion = 2600) {
  const ref = useRef(null)

  const destellar = useCallback(() => {
    ref.current?.animate?.(cuadros, { duration: duracion, easing: 'ease-out' })
  }, [duracion])

  return [ref, destellar]
}
