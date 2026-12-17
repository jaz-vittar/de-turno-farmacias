import { useSearchParams } from 'react-router'
import {
  ModalAvisoLegal,
  ModalComoFunciona,
  ModalContacto,
  ModalGuardadas,
  ModalSumarFarmacia,
} from '../../components'
import {
  PARAM_COMO_FUNCIONA,
  PARAM_CONTACTO,
  PARAM_GUARDADAS,
  PARAM_LEGAL,
  PARAM_SUMAR,
  rutaFarmaciaEnMapa,
} from '../../datos/navegacion.js'
import useAhora from '../../hooks/useAhora.js'
import useGuardadas from '../../hooks/useGuardadas.js'
import useMediaQuery from '../../hooks/useMediaQuery.js'
import useTurnos from '../../hooks/useTurnos.js'
import { resumirGuardadas } from '../../utils/guardadas.js'

/**
 * Ventanas que se abren desde cualquier página con un parámetro en la URL:
 * ?sumar=1, ?guardadas=1, ?como-funciona=1, ?contacto=1 (o =reportar) y ?legal=1.
 * Así los links funcionan desde el encabezado, el pie o la barra de abajo, y se pueden compartir.
 */
export default function Ventanas() {
  const ahora = useAhora()
  const esCelular = useMediaQuery('(max-width: 767px)')
  const [parametros, setParametros] = useSearchParams()
  const { guardadas, alternar } = useGuardadas()
  const { datos, estado: estadoTurnos } = useTurnos()

  function cerrar(parametro) {
    setParametros(
      (actuales) => {
        const nuevos = new URLSearchParams(actuales)
        nuevos.delete(parametro)
        return nuevos
      },
      { replace: true },
    )
  }

  const sumarAbierto = parametros.has(PARAM_SUMAR)
  const contacto = parametros.get(PARAM_CONTACTO)
  const esReporte = contacto === 'reportar'

  return (
    <>
      {/* Las key reinician los formularios cada vez que se abren */}
      <ModalSumarFarmacia key={String(sumarAbierto)} abierto={sumarAbierto} onCerrar={() => cerrar(PARAM_SUMAR)} />

      <ModalGuardadas
        abierto={parametros.has(PARAM_GUARDADAS)}
        onCerrar={() => cerrar(PARAM_GUARDADAS)}
        cargando={guardadas.length > 0 && estadoTurnos === 'cargando'}
        items={resumirGuardadas(datos, guardadas, ahora)}
        onQuitar={alternar}
        rutaMapa={(id) => rutaFarmaciaEnMapa(id, esCelular)}
      />

      <ModalComoFunciona abierto={parametros.has(PARAM_COMO_FUNCIONA)} onCerrar={() => cerrar(PARAM_COMO_FUNCIONA)} />

      <ModalContacto
        key={contacto ?? 'cerrado'}
        abierto={contacto != null}
        onCerrar={() => cerrar(PARAM_CONTACTO)}
        motivoInicial="dato"
        mensajeInicial={esReporte ? 'Hay un dato incorrecto en: ' : ''}
      />

      <ModalAvisoLegal abierto={parametros.has(PARAM_LEGAL)} onCerrar={() => cerrar(PARAM_LEGAL)} />
    </>
  )
}
