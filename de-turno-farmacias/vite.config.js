import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'

/**
 * Arma dist/sw.js a partir de src/sw.js con la lista de archivos del build, para que el sitio
 * abra sin señal. La versión cambia con cada build distinto: así el celular baja lo nuevo y borra lo viejo.
 */
const trabajadorSinConexion = {
  name: 'trabajador-sin-conexion',
  apply: 'build',
  generateBundle(_, bundle) {
    const archivos = Object.keys(bundle)
      .filter((nombre) => /\.(js|css|svg|png|woff2?)$/.test(nombre))
      .map((nombre) => `/${nombre}`)
      .sort()
    const version = createHash('sha256').update(archivos.join('\n')).digest('hex').slice(0, 10)
    const plantilla = readFileSync(new URL('./src/sw.js', import.meta.url), 'utf8')
    this.emitFile({
      type: 'asset',
      fileName: 'sw.js',
      source: plantilla
        .replace("'dev' /* VERSION */", JSON.stringify(version))
        .replace('[] /* ARCHIVOS */', JSON.stringify(archivos)),
    })
  },
}

/**
 * Dirección completa del sitio, para la imagen que muestran WhatsApp y las redes al compartir el link
 * (piden la dirección entera, no "/compartir.png").
 * Toma VITE_SITE_URL si está; si no, en Vercel usa el dominio de producción del proyecto.
 */
function urlDelSitio(modo) {
  const env = loadEnv(modo, process.cwd(), '')
  if (env.VITE_SITE_URL) return env.VITE_SITE_URL.replace(/\/$/, '')
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`
  return ''
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const sitio = urlDelSitio(mode)

  return {
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: 'serve',
    },
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      {
        name: 'url-del-sitio',
        transformIndexHtml: (html) => html.replaceAll('%URL_SITIO%', sitio),
      },
      trabajadorSinConexion,
    ],
  }
})
