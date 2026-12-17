import { hayGoogleMaps } from '../../utils/googleMaps.js'
import MapaGoogle from './MapaGoogle.jsx'
import MapaLeaflet from './MapaLeaflet.jsx'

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
  return hayGoogleMaps ? <MapaGoogle {...props} /> : <MapaLeaflet {...props} />
}
