// Registra el trabajador del sitio (dist/sw.js, armado desde src/sw.js), que guarda el sitio
// en el celular para que abra sin señal. Solo en el sitio publicado: en desarrollo molestaría
// (se quedaría con versiones viejas de los archivos).

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Sin trabajador el sitio anda igual, solo que no abre sin señal
    })
  })
}
