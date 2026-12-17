const RADIO_TIERRA_KM = 6371

const tieneUbicacion = (p) => p?.lat != null && p?.lng != null

/** Distancia en km entre dos puntos { lat, lng } (fórmula de haversine). null si a alguno le falta la ubicación. */
export function distanciaKm(a, b) {
  if (!tieneUbicacion(a) || !tieneUbicacion(b)) return null
  const rad = (grados) => (grados * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * RADIO_TIERRA_KM * Math.asin(Math.sqrt(h))
}
