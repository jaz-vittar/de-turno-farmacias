import { useEffect, useRef, useState } from 'react'
import { CRUZ } from '../../datos/marca.js'
import { cargarGoogleMaps, EVENTO_ERROR_GOOGLE, ID_MAPA } from '../../utils/googleMaps.js'
import './MapaFarmacias.css'

const CENTRO_TUCUMAN = { lat: -26.8303, lng: -65.2038 }
const ZOOM_MAXIMO_AL_ENCUADRAR = 15

/** El pin de siempre (círculo con la cruz), centrado sobre el punto. */
function crearPin(estado, seleccionada) {
  const tamano = seleccionada ? 34 : 24
  const pin = document.createElement('span')
  pin.className = ['mapa-farmacias__pin', `mapa-farmacias__pin--${estado}`, seleccionada && 'mapa-farmacias__pin--seleccionada']
    .filter(Boolean)
    .join(' ')
  pin.style.width = `${tamano}px`
  pin.style.height = `${tamano}px`
  pin.style.transform = 'translateY(50%)' // Google apoya el contenido por abajo; así queda centrado
  pin.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${CRUZ}"/></svg>`
  return pin
}

function crearPuntoUsuario() {
  const punto = document.createElement('span')
  punto.className = 'mapa-farmacias__usuario'
  punto.style.width = '18px'
  punto.style.height = '18px'
  punto.style.transform = 'translateY(50%)'
  return punto
}

/**
 * Mapa de farmacias con Google Maps, con el estilo de Google.
 * Mismas props que MapaLeaflet, más:
 *   gestos: 'cooperative' (en computadora pide Ctrl para hacer zoom con la rueda) o 'greedy' (pantalla completa)
 *   posicionZoom: dónde van los botones + y − (ej: 'RIGHT_TOP', 'RIGHT_CENTER')
 */
export default function MapaGoogle({
  puntos,
  seleccionadaId,
  onSeleccionar,
  referencia,
  gestos = 'cooperative',
  posicionZoom = 'RIGHT_TOP',
  children,
  className = '',
}) {
  const refLienzo = useRef(null)
  const refMapa = useRef(null)
  const refMarcador = useRef(null) // clase AdvancedMarkerElement
  const refPines = useRef(new Map())
  const refUsuario = useRef(null)
  const refSeleccionar = useRef(onSeleccionar)
  const [listo, setListo] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    refSeleccionar.current = onSeleccionar
  })

  // Crear el mapa una sola vez
  useEffect(() => {
    let cancelado = false
    const alFallar = () => setError(true)
    window.addEventListener(EVENTO_ERROR_GOOGLE, alFallar)

    cargarGoogleMaps()
      .then(async (google) => {
        const [{ Map }, { AdvancedMarkerElement }, { ControlPosition }] = await Promise.all([
          google.importLibrary('maps'),
          google.importLibrary('marker'),
          google.importLibrary('core'),
        ])
        if (cancelado || !refLienzo.current) return
        refMapa.current = new Map(refLienzo.current, {
          center: CENTRO_TUCUMAN,
          zoom: 13,
          mapId: ID_MAPA,
          disableDefaultUI: true,
          zoomControl: true,
          zoomControlOptions: { position: ControlPosition[posicionZoom] },
          clickableIcons: false,
          gestureHandling: gestos,
        })
        refMarcador.current = AdvancedMarkerElement
        setListo(true)
      })
      .catch(() => !cancelado && setError(true))

    return () => {
      cancelado = true
      window.removeEventListener(EVENTO_ERROR_GOOGLE, alFallar)
    }
    // Las opciones del mapa se fijan al crearlo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Pines: agregar, mover, quitar y resaltar el elegido
  const clavePines = puntos.map((p) => `${p.id}:${p.estado}:${p.lat},${p.lng}`).join('|')
  useEffect(() => {
    if (!listo) return
    const Marcador = refMarcador.current
    const pines = refPines.current
    const ids = new Set(puntos.map((p) => p.id))

    for (const [id, pin] of pines) {
      if (!ids.has(id)) {
        pin.map = null
        pines.delete(id)
      }
    }
    for (const punto of puntos) {
      const elegida = punto.id === seleccionadaId
      let pin = pines.get(punto.id)
      if (!pin) {
        pin = new Marcador({ map: refMapa.current, title: punto.nombre, gmpClickable: true })
        pin.addListener('click', () => refSeleccionar.current?.(punto.id))
        pines.set(punto.id, pin)
      }
      pin.position = { lat: punto.lat, lng: punto.lng }
      pin.content = crearPin(punto.estado, elegida)
      pin.zIndex = elegida ? 1000 : 0
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listo, clavePines, seleccionadaId])

  // Puntito lima del usuario o del lugar de referencia
  useEffect(() => {
    if (!listo) return
    if (!referencia) {
      if (refUsuario.current) refUsuario.current.map = null
      return
    }
    if (!refUsuario.current) {
      refUsuario.current = new refMarcador.current({ map: refMapa.current, content: crearPuntoUsuario(), zIndex: 5000 })
    }
    refUsuario.current.map = refMapa.current
    refUsuario.current.position = { lat: referencia.lat, lng: referencia.lng }
    refUsuario.current.title = referencia.etiqueta ?? ''
  }, [listo, referencia?.lat, referencia?.lng, referencia?.etiqueta, referencia])

  // Encuadrar todas cuando cambia qué farmacias se muestran (ej: al filtrar por zona)
  const claveIds = puntos.map((p) => p.id).join(',')
  useEffect(() => {
    if (!listo || !puntos.length) return
    const mapa = refMapa.current
    const limites = new window.google.maps.LatLngBounds()
    puntos.forEach((p) => limites.extend({ lat: p.lat, lng: p.lng }))
    mapa.fitBounds(limites, 48)
    window.google.maps.event.addListenerOnce(mapa, 'idle', () => {
      if (mapa.getZoom() > ZOOM_MAXIMO_AL_ENCUADRAR) mapa.setZoom(ZOOM_MAXIMO_AL_ENCUADRAR)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listo, claveIds])

  // Si la elegida quedó fuera de la vista, mover el mapa hasta ella
  const elegida = puntos.find((p) => p.id === seleccionadaId)
  useEffect(() => {
    if (!listo || elegida?.lat == null) return
    const destino = { lat: elegida.lat, lng: elegida.lng }
    const limites = refMapa.current.getBounds()
    if (limites && !limites.contains(destino)) refMapa.current.panTo(destino)
  }, [listo, elegida?.lat, elegida?.lng])

  return (
    <div className={`mapa-farmacias mapa-farmacias--google ${className}`.trim()}>
      <div ref={refLienzo} className="mapa-farmacias__lienzo" />

      {error && (
        <p className="mapa-farmacias__error" role="status">
          No pudimos cargar el mapa de Google. Revisá la clave de Google Maps o tu conexión.
        </p>
      )}

      {children && <div className="mapa-farmacias__superpuesto">{children}</div>}
    </div>
  )
}
