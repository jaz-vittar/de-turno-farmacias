import { lazy, Suspense } from 'react'
import { hayGoogleMaps } from '../../utils/googleMaps.js'
import './MapaFarmacias.css'

// El mapa es lo más pesado del sitio: se descarga recién cuando hay que mostrarlo
const MapaGoogle = lazy(() => import('./MapaGoogle.jsx'))
const MapaLeaflet = lazy(() => import('./MapaLeaflet.jsx'))

/**
 * Mapa de farmacias. Con clave de Google Maps (VITE_GOOGLE_MAPS_KEY en .env.local) usa Google,
 * con su estilo; sin clave usa OpenStreetMap. Las dos versiones reciben las mismas props:
 * puntos: [{ id, nombre, lat, lng, estado: 'abierta' | 'abre' | 'cerrada' }]
 * seleccionadaId / onSeleccionar: farmacia resaltada
 * referencia: { lat, lng, etiqueta } punto desde donde se mide la distancia (el puntito lima)
 * children: contenido encima del mapa (ej: la ficha de la farmacia)
 * gestos / posicionZoom: solo Google (ver MapaGoogle)
 */
export default function MapaFarmacias(props) {
  const Mapa = hayGoogleMaps ? MapaGoogle : MapaLeaflet

  return (
    <Suspense
      fallback={
        <div className={`mapa-farmacias mapa-farmacias--cargando ${props.className ?? ''}`.trim()} aria-busy="true">
          <span className="mapa-farmacias__aviso-carga">Cargando el mapa…</span>
        </div>
      }
    >
      <Mapa {...props} />
    </Suspense>
  )
}
