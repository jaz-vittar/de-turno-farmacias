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

/**
 * Pasa un celular escrito como sea al formato de WhatsApp (549 + característica + número).
 * "381 15 555-0101", "0381 555 0101", "+54 9 381 555-0101" -> "5493815550101".
 * Devuelve null si no se puede (le faltan o le sobran números).
 */
export function normalizarWhatsapp(texto = '') {
  let digitos = String(texto).replace(/\D/g, '')
  if (digitos.startsWith('54')) digitos = digitos.slice(2).replace(/^9/, '')
  digitos = digitos.replace(/^0/, '')
  // Sin el 15 que va después de la característica (de 2, 3 o 4 cifras)
  if (digitos.length === 12) {
    const corte = [3, 4, 2].find((largo) => digitos.slice(largo, largo + 2) === '15')
    if (corte) digitos = digitos.slice(0, corte) + digitos.slice(corte + 2)
  }
  return digitos.length === 10 ? `549${digitos}` : null
}

/** "5493815550101" -> "381 555-0101" (para mostrarlo en el formulario). */
export function mostrarWhatsapp(numero = '') {
  const local = String(numero).replace(/^549/, '')
  return local.length === 10 ? `${local.slice(0, 3)} ${local.slice(3, 6)}-${local.slice(6)}` : String(numero)
}

/** Abre la ruta en Google Maps (en el celu abre la app). */
export function enlaceComoLlegar({ lat, lng, direccion }) {
  const destino = lat != null && lng != null ? `${lat},${lng}` : direccion
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destino)}`
}
