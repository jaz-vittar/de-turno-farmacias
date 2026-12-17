import { useEffect } from 'react'
import { Outlet, useLocation, useSearchParams } from 'react-router'
import {
  BarraConexion,
  Encabezado,
  ModalGuardadas,
  ModalSumarFarmacia,
  NavInferior,
  PiePagina,
} from '../../components'
import {
  accionEncabezado,
  columnasPie,
  enlacesEncabezado,
  itemsNavInferior,
  PARAM_GUARDADAS,
  PARAM_SUMAR,
  rutaFarmaciaEnMapa,
  rutas,
} from '../../datos/navegacion.js'
import useAhora from '../../hooks/useAhora.js'
import useEnLinea from '../../hooks/useEnLinea.js'
import useGuardadas from '../../hooks/useGuardadas.js'
import useTurnos from '../../hooks/useTurnos.js'
import { resumirGuardadas } from '../../utils/guardadas.js'
import './Plantilla.css'

/**
 * Estructura común a todas las páginas: encabezado, contenido, pie y barra de abajo en celular.
 * También maneja las ventanas que se abren desde cualquier página:
 * "Sumá tu farmacia" (?sumar=1) y "Tus guardadas" (?guardadas=1).
 */
export default function Plantilla() {
  const enLinea = useEnLinea()
  const ahora = useAhora()
  const [parametros, setParametros] = useSearchParams()
  const { guardadas, alternar } = useGuardadas()
  const { datos, estado: estadoTurnos } = useTurnos()

  const { pathname } = useLocation()

  // Al cambiar de página, arrancar desde arriba (sin animación: es otra página).
  // Dentro de la misma página el desplazamiento lo hace EnlaceRuta, con animación,
  // y las secciones (/#calendario) las maneja cada página al cargar.
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0)
  }, [pathname])

  const sumarAbierto = parametros.has(PARAM_SUMAR)
  const guardadasAbierto = parametros.has(PARAM_GUARDADAS)

  function cerrarVentana(parametro) {
    setParametros(
      (actuales) => {
        const nuevos = new URLSearchParams(actuales)
        nuevos.delete(parametro)
        return nuevos
      },
      { replace: true },
    )
  }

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
      <PiePagina columnas={columnasPie} notaIzquierda={`© ${ahora.getFullYear()} De Turno · Hecho en Tucumán · Datos de ejemplo en este prototipo`} />
      <NavInferior items={itemsNavInferior} />

      {/* La key reinicia el formulario cada vez que se abre */}
      <ModalSumarFarmacia key={String(sumarAbierto)} abierto={sumarAbierto} onCerrar={() => cerrarVentana(PARAM_SUMAR)} />
      <ModalGuardadas
        abierto={guardadasAbierto}
        onCerrar={() => cerrarVentana(PARAM_GUARDADAS)}
        cargando={guardadas.length > 0 && estadoTurnos === 'cargando'}
        items={resumirGuardadas(datos, guardadas, ahora)}
        onQuitar={alternar}
        rutaMapa={rutaFarmaciaEnMapa}
      />
    </div>
  )
}
