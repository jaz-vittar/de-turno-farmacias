import { Outlet, useSearchParams } from 'react-router'
import { BarraConexion, Encabezado, ModalSumarFarmacia, NavInferior, PiePagina } from '../../components'
import {
  accionEncabezado,
  columnasPie,
  enlacesEncabezado,
  itemsNavInferior,
  PARAM_SUMAR,
} from '../../datos/navegacion.js'
import useEnLinea from '../../hooks/useEnLinea.js'
import './Plantilla.css'

/**
 * Estructura común a todas las páginas: encabezado, contenido, pie y barra de abajo en celular.
 * También maneja la ventana "Sumá tu farmacia", que se abre con ?sumar=1 desde cualquier página.
 */
export default function Plantilla() {
  const enLinea = useEnLinea()
  const [parametros, setParametros] = useSearchParams()
  const sumarAbierto = parametros.has(PARAM_SUMAR)

  function cerrarSumar() {
    setParametros(
      (actuales) => {
        const nuevos = new URLSearchParams(actuales)
        nuevos.delete(PARAM_SUMAR)
        return nuevos
      },
      { replace: true },
    )
  }

  return (
    <div className="plantilla">
      {!enLinea && <BarraConexion />}
      <Encabezado enlaces={enlacesEncabezado} accion={accionEncabezado} />
      <main className="plantilla__principal">
        <Outlet />
      </main>
      <PiePagina
        columnas={columnasPie}
        aviso="Las farmacias de turno del Gran Tucumán, en un solo lugar. Datos de ejemplo en este prototipo."
      />
      <NavInferior items={itemsNavInferior} />
      {/* La key reinicia el formulario cada vez que se abre */}
      <ModalSumarFarmacia key={String(sumarAbierto)} abierto={sumarAbierto} onCerrar={cerrarSumar} />
    </div>
  )
}
