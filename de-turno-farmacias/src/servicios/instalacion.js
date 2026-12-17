// Instalar el sitio como app (Android y Chrome de computadora).
// El navegador avisa una sola vez, al cargar, que se puede instalar: guardamos ese aviso para usarlo
// cuando la persona toca "Instalar en el celular". En iPhone no existe: ahí se muestran los pasos.

let aviso = null

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (evento) => {
    evento.preventDefault() // sin el cartel automático: se instala desde Más
    aviso = evento
  })
  window.addEventListener('appinstalled', () => {
    aviso = null
  })
}

/**
 * Abre la ventana de instalación del navegador.
 * Devuelve 'instalada' | 'cancelada' | 'no-disponible' (ej: iPhone o ya instalada).
 */
export async function pedirInstalacion() {
  if (!aviso) return 'no-disponible'
  const pedido = aviso
  aviso = null // el navegador permite usarlo una sola vez
  await pedido.prompt()
  const { outcome } = await pedido.userChoice
  return outcome === 'accepted' ? 'instalada' : 'cancelada'
}
