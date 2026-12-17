import { useSyncExternalStore } from 'react'
import { lugares, MI_UBICACION } from '../datos/lugares.js'

/**
 * Punto desde donde se miden las distancias ("Centro", "Yerba Buena"... o el GPS del celular).
 * Es uno solo para todo el sitio: lo que se elige en el encabezado vale en Turnos, Mapa y Consultar.
 * Se recuerda en el navegador; el GPS se pide solo cuando la persona lo elige.
 */

const CLAVE = 'deTurno:referencia'

function leerGuardada() {
  try {
    const valor = localStorage.getItem(CLAVE)
    if (lugares.some((l) => l.valor === valor)) return valor
  } catch {
    // sin almacenamiento
  }
  return lugares[0].valor
}

// valor: lo elegido (un lugar o MI_UBICACION) · lugar: el último lugar de la lista, para cuando falla el GPS
// gps: inactivo | buscando | ok | denegada | error
const inicial = leerGuardada()
let estado = { valor: inicial, lugar: inicial, gps: 'inactivo', posicion: null }
const oyentes = new Set()

function cambiar(cambios) {
  estado = { ...estado, ...cambios }
  oyentes.forEach((avisar) => avisar())
}

function suscribir(avisar) {
  oyentes.add(avisar)
  return () => oyentes.delete(avisar)
}

const leer = () => estado

function pedirUbicacion() {
  if (!('geolocation' in navigator)) {
    cambiar({ valor: MI_UBICACION, gps: 'error' })
    return
  }
  cambiar({ valor: MI_UBICACION, gps: 'buscando' })
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => cambiar({ gps: 'ok', posicion: { lat: coords.latitude, lng: coords.longitude } }),
    (error) => cambiar({ gps: error.code === error.PERMISSION_DENIED ? 'denegada' : 'error' }),
    { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
  )
}

/** Elegir un lugar de la lista o MI_UBICACION (pide el GPS). */
export function elegirReferencia(valor) {
  if (valor === MI_UBICACION) {
    pedirUbicacion()
    return
  }
  try {
    localStorage.setItem(CLAVE, valor)
  } catch {
    // sin almacenamiento: vale mientras esté abierta la página
  }
  cambiar({ valor, lugar: valor })
}

/**
 * Devuelve { valor, gps, punto, texto, corto, elegir }.
 * punto: { lat, lng, nombre, etiqueta } para medir distancias y dibujar el puntito en el mapa.
 * Si el GPS falla o todavía está buscando, se mide desde el último lugar elegido de la lista.
 */
export default function useReferencia() {
  const { valor, lugar: valorLugar, gps, posicion } = useSyncExternalStore(suscribir, leer, leer)
  const lugar = lugares.find((l) => l.valor === valorLugar) ?? lugares[0]
  const conGps = valor === MI_UBICACION && gps === 'ok' && posicion

  const punto = conGps
    ? { ...posicion, nombre: 'tu ubicación', etiqueta: 'Vos estás acá' }
    : { ...lugar, etiqueta: `Referencia: ${lugar.etiqueta}` }

  let texto = punto.nombre
  if (valor === MI_UBICACION && gps === 'buscando') texto = 'tu ubicación (buscando…)'

  return {
    valor,
    gps,
    punto,
    texto,
    corto: valor === MI_UBICACION ? 'Cerca mío' : lugar.corto,
    elegir: elegirReferencia,
    /** Deja de usar el GPS y vuelve al último lugar de la lista (ej: si no dieron permiso). */
    olvidarGps: () => elegirReferencia(lugar.valor),
  }
}
