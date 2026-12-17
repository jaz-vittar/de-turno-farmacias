import './SaltarContenido.css'

/**
 * "Saltar al contenido": primer enlace de la página, invisible hasta que se llega con Tab.
 * Lleva el foco al contenido principal sin pasar por todo el menú (para quien navega con teclado).
 * destino: id del <main> (que debe tener tabIndex={-1} para poder recibir el foco)
 */
export default function SaltarContenido({ destino = 'contenido' }) {
  function saltar(evento) {
    // Sin cambiar la dirección (#...), que en el inicio se usa para las secciones
    evento.preventDefault()
    const principal = document.getElementById(destino)
    principal?.focus({ preventScroll: true })
    principal?.scrollIntoView()
  }

  return (
    <a href={`#${destino}`} className="saltar-contenido" onClick={saltar}>
      Saltar al contenido
    </a>
  )
}
