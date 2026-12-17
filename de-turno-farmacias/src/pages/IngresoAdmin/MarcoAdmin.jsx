import { useId } from 'react'
import { Link } from 'react-router'
import { Icono, Logo } from '../../components'
import { rutas } from '../../datos/navegacion.js'
import './IngresoAdmin.css'

/**
 * Pantalla partida del acceso de administradores: columna verde a la izquierda
 * y el formulario a la derecha. La usan "Ingresá", "Recuperar acceso" y "Contraseña nueva".
 */
export default function MarcoAdmin({ titulo, subtitulo, tituloPestana, children }) {
  const idTitulo = useId()

  return (
    <div className="ingreso-admin">
      <title>{`${tituloPestana} · de turno`}</title>
      <meta name="robots" content="noindex" />

      <aside className="ingreso-admin__lado">
        <Link to={rutas.hoy} className="ingreso-admin__logo" aria-label="de turno, ir al sitio">
          <Logo variante="oscuro" sobreOscuro mostrarLugar={false} tamano={34} />
        </Link>

        <div className="ingreso-admin__presentacion">
          <p className="etiqueta ingreso-admin__etiqueta">Panel de administración</p>
          <p className="ingreso-admin__lema">
            Mantené los turnos <em>al día</em>
          </p>
          <p className="ingreso-admin__texto">
            Solo para el equipo de De Turno. Cada cuenta tiene un permiso: si el tuyo no alcanza para el panel, te lo
            decimos al ingresar.
          </p>
        </div>

        <Link to={rutas.hoy} className="ingreso-admin__volver">
          <Icono nombre="chevronIzquierda" tamano={20} />
          Volver al sitio
        </Link>
      </aside>

      <main className="ingreso-admin__principal">
        <section className="ingreso-admin__caja" aria-labelledby={idTitulo}>
          <h1 id={idTitulo} className="ingreso-admin__titulo">
            {titulo}
          </h1>
          {subtitulo && <p className="ingreso-admin__subtitulo">{subtitulo}</p>}

          {children}

          <p className="ingreso-admin__nota">¿Sos de una farmacia? El acceso para farmacias llega con la prueba piloto.</p>
        </section>
      </main>
    </div>
  )
}
