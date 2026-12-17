import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { BarraConexion, Encabezado, NavInferior, PiePagina, SaltarContenido, SelectorLugar } from '../../components'
import { lugares, MI_UBICACION } from '../../datos/lugares.js'
import { accionEncabezado, columnasPie, enlacesEncabezado, itemsNavInferior, rutas } from '../../datos/navegacion.js'
import useEnLinea from '../../hooks/useEnLinea.js'
import useGuardadas from '../../hooks/useGuardadas.js'
import useReferencia from '../../hooks/useReferencia.js'
import useTurnos from '../../hooks/useTurnos.js'
import Ventanas from './Ventanas.jsx'
import './Plantilla.css'

/**
 * Estructura común a todas las páginas: encabezado, contenido, pie, barra de abajo en celular
 * y las ventanas que se abren desde cualquier lado (ver Ventanas.jsx).
 */
export default function Plantilla() {
  const enLinea = useEnLinea()
  const { datos } = useTurnos() // para decir de cuándo son los turnos guardados si no hay señal
  const { guardadas } = useGuardadas()
  const { pathname } = useLocation()
  const referencia = useReferencia()
  // Páginas internas de Más (/mas/contacto...): en el celular el logo pasa a ser "‹ Más"
  const esInternaDeMas = pathname.startsWith(`${rutas.mas}/`)

  // Al cambiar de página, arrancar desde arriba (sin animación: es otra página).
  // Dentro de la misma página el desplazamiento lo hace EnlaceRuta, con animación,
  // y las secciones (/#calendario) las maneja cada página al cargar.
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="plantilla">
      <SaltarContenido />
      {!enLinea && <BarraConexion guardadoEn={datos?.guardadoEn} />}
      <Encabezado
        enlaces={enlacesEncabezado}
        guardadas={{ ruta: rutas.guardadas, cantidad: guardadas.length }}
        accion={accionEncabezado}
        volver={esInternaDeMas ? { texto: 'Más', ruta: rutas.mas } : undefined}
        extraCelular={
          <SelectorLugar
            texto={referencia.corto}
            valor={referencia.valor}
            onCambiar={referencia.elegir}
            opciones={[{ valor: MI_UBICACION, etiqueta: 'Mi ubicación' }, ...lugares]}
          />
        }
      />
      <main id="contenido" tabIndex={-1} className="plantilla__principal">
        <Suspense fallback={<div className="plantilla__cargando" aria-busy="true" />}>
          <Outlet />
        </Suspense>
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
