import { Suspense, useEffect } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { Icono, Logo, NavInferior, SaltarContenido } from '../../components'
import { rutas } from '../../datos/navegacion.js'
import useAlmacen from '../../hooks/useAlmacen.js'
import useSesion from '../../hooks/useSesion.js'
import { cerrarSesion } from '../../servicios/auth.js'
import { iniciales } from '../../utils/admin.js'
import { aISO } from '../../utils/fechas.js'
import './Admin.css'

/**
 * Marco del panel de administración: barra lateral oscura y la página elegida a la derecha.
 * En el celular: barra oscura arriba y pestañas abajo (Turnos, Farmacias, Importar, Perfil).
 * Sin sesión iniciada manda al ingreso.
 */
export default function PanelAdmin() {
  const sesion = useSesion()
  const { farmacias, turnos } = useAlmacen()
  const { pathname } = useLocation()
  const navegar = useNavigate()

  // Al cambiar de sección, arrancar desde arriba
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  if (!sesion) return <Navigate to={rutas.admin} replace />

  const hoy = aISO(new Date())
  const turnosProximos = turnos.filter((t) => t.fecha >= hoy).length

  const secciones = [
    { texto: 'Turnos', ruta: rutas.adminTurnos, cantidad: turnosProximos },
    { texto: 'Farmacias', ruta: rutas.adminFarmacias, cantidad: farmacias.length },
    { texto: 'Importar PDF', ruta: rutas.adminImportar },
  ]

  function salir() {
    cerrarSesion()
    navegar(rutas.admin, { replace: true })
  }

  return (
    <div className="panel-admin">
      <meta name="robots" content="noindex" />
      <SaltarContenido />

      <aside className="panel-admin__lateral">
        <Link to={rutas.adminTurnos} className="panel-admin__logo" aria-label="de turno, administración: ir a turnos">
          <Logo variante="oscuro" sobreOscuro lugar="Administración" tamano={34} />
        </Link>

        <nav className="panel-admin__nav" aria-label="Secciones del panel">
          <ul>
            {secciones.map((seccion) => (
              <li key={seccion.ruta}>
                <NavLink to={seccion.ruta} className="panel-admin__enlace">
                  <span className="panel-admin__enlace-texto">{seccion.texto}</span>
                  {seccion.cantidad != null && (
                    <span className="panel-admin__cantidad" aria-label={`(${seccion.cantidad})`}>
                      {seccion.cantidad}
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="panel-admin__pie">
          <a href={rutas.hoy} target="_blank" rel="noreferrer" className="panel-admin__sitio">
            Ver sitio público
            <Icono nombre="externo" tamano={16} />
            <span className="panel-admin__oculto">(se abre en otra pestaña)</span>
          </a>

          <NavLink to={rutas.adminPerfil} className="panel-admin__usuario">
            <span className="panel-admin__avatar" aria-hidden="true">
              {iniciales(sesion.nombre)}
            </span>
            <span className="panel-admin__usuario-textos">
              <span className="panel-admin__usuario-nombre">{sesion.nombre}</span>
              <span className="panel-admin__usuario-detalle">Ver mi perfil</span>
            </span>
            <Icono nombre="chevronDerecha" tamano={18} className="panel-admin__usuario-flecha" />
          </NavLink>

          <button type="button" className="panel-admin__salir" onClick={salir}>
            <Icono nombre="salir" tamano={18} />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Celular: barra oscura arriba (la lateral se oculta) */}
      <header className="panel-admin__barra">
        <Link to={rutas.adminTurnos} className="panel-admin__logo" aria-label="de turno, administración: ir a turnos">
          <Logo variante="oscuro" sobreOscuro lugar="Administración" tamano={30} />
        </Link>
        <a href={rutas.hoy} target="_blank" rel="noreferrer" className="panel-admin__barra-sitio">
          Ver sitio
          <Icono nombre="externo" tamano={16} />
          <span className="panel-admin__oculto">(se abre en otra pestaña)</span>
        </a>
      </header>

      <main id="contenido" tabIndex={-1} className="panel-admin__principal">
        <Suspense fallback={null}>
          <Outlet />
        </Suspense>
      </main>

      {/* Celular: pestañas abajo, como en el sitio público */}
      <NavInferior
        className="panel-admin__nav-inferior"
        items={[
          { etiqueta: 'Turnos', icono: 'calendario', ruta: rutas.adminTurnos },
          { etiqueta: 'Farmacias', icono: 'tienda', ruta: rutas.adminFarmacias },
          { etiqueta: 'Importar', icono: 'subir', ruta: rutas.adminImportar },
          { etiqueta: 'Perfil', icono: 'persona', ruta: rutas.adminPerfil },
        ]}
      />
    </div>
  )
}
