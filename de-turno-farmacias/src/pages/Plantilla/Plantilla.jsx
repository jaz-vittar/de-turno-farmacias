import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { BarraConexion, Encabezado, NavInferior, PiePagina } from '../../components'
import { accionEncabezado, columnasPie, enlacesEncabezado, itemsNavInferior, rutas } from '../../datos/navegacion.js'
import useEnLinea from '../../hooks/useEnLinea.js'
import useGuardadas from '../../hooks/useGuardadas.js'
import Ventanas from './Ventanas.jsx'
import './Plantilla.css'

/**
 * Estructura común a todas las páginas: encabezado, contenido, pie, barra de abajo en celular
 * y las ventanas que se abren desde cualquier lado (ver Ventanas.jsx).
 */
export default function Plantilla() {
  const enLinea = useEnLinea()
  const { guardadas } = useGuardadas()
  const { pathname } = useLocation()

  // Al cambiar de página, arrancar desde arriba (sin animación: es otra página).
  // Dentro de la misma página el desplazamiento lo hace EnlaceRuta, con animación,
  // y las secciones (/#calendario) las maneja cada página al cargar.
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="plantilla">
      {!enLinea && <BarraConexion />}
      <Encabezado
        enlaces={enlacesEncabezado}
        guardadas={{ ruta: rutas.guardadas, cantidad: guardadas.length }}
        accion={accionEncabezado}
      />
      <main className="plantilla__principal">
        <Outlet />
      </main>
      <PiePagina
        columnas={columnasPie}
        notaIzquierda={`© ${new Date().getFullYear()} De Turno · Hecho en Tucumán · Datos de ejemplo en este prototipo`}
      />
      <NavInferior items={itemsNavInferior} />
      <Ventanas />
    </div>
  )
}
