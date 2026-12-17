// Carga del mapa de Google (Maps JavaScript API) sin librerías extra.
//
// Para usarlo, poné la clave en un archivo .env.local en la raíz del proyecto (no se sube a git):
//   VITE_GOOGLE_MAPS_KEY=tu-clave
//   VITE_GOOGLE_MAPS_MAP_ID=tu-map-id   (opcional; sin él se usa el de prueba de Google)
// En Vercel, las mismas variables van en Settings › Environment Variables.
// Sin clave, el sitio usa el mapa de OpenStreetMap (MapaLeaflet).
//
// La clave queda a la vista en el navegador (así funciona Google Maps): en Google Cloud,
// restringila a los dominios del sitio (HTTP referrers) y a la "Maps JavaScript API".

const CLAVE = import.meta.env.VITE_GOOGLE_MAPS_KEY
export const ID_MAPA = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID || 'DEMO_MAP_ID'
export const hayGoogleMaps = Boolean(CLAVE)

/** Evento que se dispara si Google rechaza la clave (vencida, mal copiada o sin permisos). */
export const EVENTO_ERROR_GOOGLE = 'deturno:google-maps-error'

let promesa = null

/** Carga el script de Google una sola vez y devuelve window.google.maps. */
export function cargarGoogleMaps() {
  if (window.google?.maps?.importLibrary) return Promise.resolve(window.google.maps)
  if (promesa) return promesa

  promesa = new Promise((resolver, rechazar) => {
    const avisoListo = '__deTurnoGoogleMapsListo'
    window[avisoListo] = () => resolver(window.google.maps)
    // Google llama a esta función global cuando la clave no sirve
    window.gm_authFailure = () => window.dispatchEvent(new Event(EVENTO_ERROR_GOOGLE))

    const parametros = new URLSearchParams({
      key: CLAVE,
      v: 'weekly',
      loading: 'async',
      language: 'es',
      region: 'AR',
      callback: avisoListo,
    })
    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?${parametros}`
    script.async = true
    script.onerror = () => {
      promesa = null
      rechazar(new Error('No se pudo cargar Google Maps'))
    }
    document.head.append(script)
  })
  return promesa
}
