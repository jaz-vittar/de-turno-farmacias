const formatoKm = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 })

/** 0.42 -> "420 m", 1.25 -> "1,3 km" */
export function formatearDistancia(km) {
  if (km == null || Number.isNaN(km)) return ''
  if (km < 1) return `${Math.round((km * 1000) / 10) * 10} m`
  return `${formatoKm.format(km)} km`
}

export function enlaceTelefono(telefono = '') {
  return `tel:${String(telefono).replace(/[^\d+]/g, '')}`
}

/**
 * El número tiene que venir en formato internacional sin el 15:
 * 549 + característica + número (ej: 5493814123456).
 */
export function enlaceWhatsapp(numero = '', mensaje) {
  const digitos = String(numero).replace(/\D/g, '')
  const texto = mensaje ? `?text=${encodeURIComponent(mensaje)}` : ''
  return `https://wa.me/${digitos}${texto}`
}

/** Abre la ruta en Google Maps (en el celu abre la app). */
export function enlaceComoLlegar({ lat, lng, direccion }) {
  const destino = lat != null && lng != null ? `${lat},${lng}` : direccion
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destino)}`
}
