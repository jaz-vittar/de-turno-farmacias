import { useEffect } from 'react'
import L from 'leaflet'
import { MapContainer, Marker, TileLayer, Tooltip, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { CRUZ } from '../../datos/marca.js'
import './MapaFarmacias.css'

const CENTRO_TUCUMAN = [-26.8303, -65.2038]

const reducirMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function iconoPin(estado, seleccionada) {
  const tamano = seleccionada ? 34 : 24
  const clases = ['mapa-farmacias__pin', `mapa-farmacias__pin--${estado}`, seleccionada && 'mapa-farmacias__pin--seleccionada']
    .filter(Boolean)
    .join(' ')

  return L.divIcon({
    className: 'mapa-farmacias__marcador',
    html: `<span class="${clases}"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="${CRUZ}"/></svg></span>`,
    iconSize: [tamano, tamano],
    iconAnchor: [tamano / 2, tamano / 2],
  })
}

// Puntito del usuario (o del punto de referencia elegido)
const iconoUsuario = L.divIcon({
  className: 'mapa-farmacias__marcador',
  html: '<span class="mapa-farmacias__usuario"></span>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})

/** Encuadra todas las farmacias cuando cambia la lista (ej: al filtrar por zona). */
function AjustarVista({ puntos }) {
  const mapa = useMap()
  const clave = puntos.map((p) => p.id).join(',')

  useEffect(() => {
    if (!puntos.length) return
    const limites = L.latLngBounds(puntos.map((p) => [p.lat, p.lng]))
    mapa.fitBounds(limites, { padding: [40, 40], maxZoom: 15, animate: !reducirMovimiento() })
    // Solo cuando cambia qué farmacias se muestran, no en cada render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave, mapa])

  return null
}

/** Si la farmacia elegida quedó fuera de la vista, mueve el mapa hasta ella. */
function SeguirSeleccion({ punto }) {
  const mapa = useMap()
  const lat = punto?.lat
  const lng = punto?.lng

  useEffect(() => {
    if (lat == null || lng == null) return
    const destino = L.latLng(lat, lng)
    if (!mapa.getBounds().pad(-0.2).contains(destino)) {
      mapa.panTo(destino, { animate: !reducirMovimiento() })
    }
  }, [lat, lng, mapa])

  return null
}

/**
 * Mapa de farmacias con Leaflet y OpenStreetMap (se usa cuando no hay clave de Google Maps).
 * puntos: [{ id, nombre, lat, lng, estado: 'abierta' | 'abre' }]
 * seleccionadaId / onSeleccionar: farmacia resaltada
 * referencia: { lat, lng, etiqueta } punto desde donde se mide la distancia (el puntito lima)
 * children: contenido encima del mapa (ej: la ficha de la farmacia)
 */
export default function MapaLeaflet({ puntos, seleccionadaId, onSeleccionar, referencia, children, className = '' }) {
  const seleccionada = puntos.find((p) => p.id === seleccionadaId)

  return (
    <div className={`mapa-farmacias ${className}`.trim()}>
      <MapContainer center={CENTRO_TUCUMAN} zoom={13} scrollWheelZoom={false} className="mapa-farmacias__lienzo">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {puntos.map((punto) => (
          <Marker
            key={punto.id}
            position={[punto.lat, punto.lng]}
            icon={iconoPin(punto.estado, punto.id === seleccionadaId)}
            title={punto.nombre}
            zIndexOffset={punto.id === seleccionadaId ? 1000 : 0}
            eventHandlers={{ click: () => onSeleccionar?.(punto.id) }}
          />
        ))}

        {/* Va después de los pines y con zIndexOffset alto para que ninguna farmacia lo tape */}
        {referencia && (
          <Marker
            position={[referencia.lat, referencia.lng]}
            icon={iconoUsuario}
            keyboard={false}
            zIndexOffset={5000}
          >
            <Tooltip direction="top" offset={[0, -10]}>
              {referencia.etiqueta}
            </Tooltip>
          </Marker>
        )}

        <AjustarVista puntos={puntos} />
        <SeguirSeleccion punto={seleccionada} />
      </MapContainer>

      {children && <div className="mapa-farmacias__superpuesto">{children}</div>}
    </div>
  )
}
