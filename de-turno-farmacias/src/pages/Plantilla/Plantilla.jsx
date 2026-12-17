import { Outlet } from 'react-router'
import { BarraConexion, Encabezado, NavInferior, PiePagina } from '../../components'
import { accionEncabezado, columnasPie, enlacesEncabezado, itemsNavInferior } from '../../datos/navegacion.js'
import useEnLinea from '../../hooks/useEnLinea.js'
import './Plantilla.css'

/** Estructura común a todas las páginas: encabezado, contenido, pie y barra de abajo en celular. */
export default function Plantilla() {
  const enLinea = useEnLinea()

  return (
    <div className="plantilla">
      {!enLinea && <BarraConexion />}
      <Encabezado enlaces={enlacesEncabezado} accion={accionEncabezado} />
      <main className="plantilla__principal">
        <Outlet />
      </main>
      <PiePagina columnas={columnasPie} />
      <NavInferior items={itemsNavInferior} />
    </div>
  )
}
