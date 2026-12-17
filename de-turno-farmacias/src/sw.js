// Trabajador del sitio (service worker): guarda el sitio en el celular para que abra sin señal.
//
// No lo importa la app: al hacer el build, vite.config.js lo copia a dist/sw.js y completa
// VERSION y ARCHIVOS (todos los .js y .css del build, incluidas las páginas que todavía no se abrieron).
// Los turnos no se guardan acá: los guarda src/servicios/turnos.js en el navegador.

const VERSION = 'dev' /* VERSION */
const ARCHIVOS = [] /* ARCHIVOS */
const CACHE = `de-turno-${VERSION}`
const CACHE_FUENTES = 'de-turno-fuentes'

const BASICOS = [
  '/',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icono-192.png',
  '/icono-512.png',
  '/apple-touch-icon.png',
]

// Con mala señal no se espera más que esto antes de mostrar lo guardado
const ESPERA_RED_MS = 4000

self.addEventListener('install', (evento) => {
  evento.waitUntil(caches.open(CACHE).then((cache) => cache.addAll([...BASICOS, ...ARCHIVOS])))
})

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    (async () => {
      // Borrar lo de versiones anteriores del sitio (las fuentes se conservan)
      const nombres = await caches.keys()
      await Promise.all(
        nombres
          .filter((nombre) => nombre.startsWith('de-turno-') && nombre !== CACHE && nombre !== CACHE_FUENTES)
          .map((nombre) => caches.delete(nombre)),
      )
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('fetch', (evento) => {
  const { request } = evento
  if (request.method !== 'GET') return
  const url = new URL(request.url)

  // Tipografías de Google: se guardan la primera vez y después se usan siempre
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    evento.respondWith(primeroGuardado(request, CACHE_FUENTES))
    return
  }

  // Lo demás de otros sitios (mapa, Google Maps) y la API: directo a internet
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return

  // Páginas: primero internet (para tener la última versión); sin señal, la guardada.
  // Todas las direcciones del sitio son la misma página (index.html), así que se guarda como "/".
  if (request.mode === 'navigate') {
    evento.respondWith(paginaConRespaldo(request))
    return
  }

  // Archivos del build: tienen el contenido en el nombre, así que lo guardado nunca queda viejo
  evento.respondWith(primeroGuardado(request, CACHE))
})

async function primeroGuardado(request, nombreCache) {
  const guardada = await caches.match(request)
  if (guardada) return guardada
  const respuesta = await fetch(request)
  if (respuesta.ok || respuesta.type === 'opaque') {
    const cache = await caches.open(nombreCache)
    cache.put(request, respuesta.clone())
  }
  return respuesta
}

async function paginaConRespaldo(request) {
  const cache = await caches.open(CACHE)
  try {
    const respuesta = await conLimite(fetch(request), ESPERA_RED_MS)
    if (respuesta.ok) cache.put('/', respuesta.clone())
    return respuesta
  } catch {
    const guardada = await cache.match('/')
    if (guardada) return guardada
    return fetch(request)
  }
}

function conLimite(promesa, ms) {
  return new Promise((resolver, rechazar) => {
    const reloj = setTimeout(() => rechazar(new Error('Sin respuesta')), ms)
    promesa.then(
      (valor) => {
        clearTimeout(reloj)
        resolver(valor)
      },
      (error) => {
        clearTimeout(reloj)
        rechazar(error)
      },
    )
  })
}
