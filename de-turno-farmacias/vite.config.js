import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'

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
    ],
  }
})
