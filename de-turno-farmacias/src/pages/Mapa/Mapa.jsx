import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { AvisoFlotante, ChipsFiltro, FichaFarmacia, Icono, MapaFarmacias } from '../../components'
import { MI_UBICACION } from '../../datos/lugares.js'
import { rutas } from '../../datos/navegacion.js'
import useAhora from '../../hooks/useAhora.js'
import useGuardadas from '../../hooks/useGuardadas.js'
import useReferencia from '../../hooks/useReferencia.js'
import useTurnos from '../../hooks/useTurnos.js'
import { armarFarmaciasDeTurno, opcionesZona, zonaInicial } from '../../utils/deTurno.js'
import { distanciaKm } from '../../utils/geo.js'
import './Mapa.css'

/**
 * Pestaña Mapa del celular: mapa a pantalla completa con las farmacias de turno hoy.
 * Tocar un punto muestra su ficha abajo. La farmacia elegida va en la URL (?farmacia=id)
 * para que "Ficha ›" y "Ver en el mapa" lleguen directo.
 */
export default function Mapa() {
  const ahora = useAhora()
  const [parametros, setParametros] = useSearchParams()
  const { datos, estado: estadoCarga } = useTurnos()
  const referencia = useReferencia()
  const { estaGuardada, alternar } = useGuardadas()
  const [zona, setZona] = useState(() => zonaInicial(parametros))
  const [aviso, setAviso] = useState(null)

  const deTurno = armarFarmaciasDeTurno(datos, ahora, referencia.punto)
  const visibles = deTurno.filter((f) => zona === 'todas' || f.farmacia.zona === zona)

  // La elegida puede no estar de turno hoy (ej: desde el calendario de otro día)
  const seleccionadaId = parametros.get('farmacia')
  let seleccionada = deTurno.find((f) => f.farmacia.id === seleccionadaId)
  if (!seleccionada && seleccionadaId) {
    const farmacia = datos?.farmacias.find((f) => f.id === seleccionadaId)
    if (farmacia) {
      seleccionada = {
        farmacia,
        estado: 'cerrada',
        textoEstado: 'Hoy no está de turno',
        distancia: distanciaKm(referencia.punto, farmacia),
      }
    }
  }

  const puntos = [...visibles, ...(seleccionada && !visibles.includes(seleccionada) ? [seleccionada] : [])]
    .filter((f) => f.farmacia.lat != null && f.farmacia.lng != null)
    .map((f) => ({ id: f.farmacia.id, nombre: f.farmacia.nombre, lat: f.farmacia.lat, lng: f.farmacia.lng, estado: f.estado }))

  function elegir(id) {
    setParametros(
      (actuales) => {
        const nuevos = new URLSearchParams(actuales)
        if (id) nuevos.set('farmacia', id)
        else nuevos.delete('farmacia')
        return nuevos
      },
      { replace: true },
    )
  }

  function alternarGuardada(farmacia) {
    const quedoGuardada = alternar(farmacia.id)
    setAviso(quedoGuardada ? `Guardamos ${farmacia.nombre} en tus favoritas.` : `Sacamos ${farmacia.nombre} de tus favoritas.`)
  }

  return (
    <div className="pagina-mapa">
      <title>Mapa de farmacias de turno · de turno</title>
      <h1 className="pagina-mapa__oculto">Mapa de farmacias de turno hoy</h1>

      <MapaFarmacias
        className="pagina-mapa__mapa"
        puntos={puntos}
        seleccionadaId={seleccionada?.farmacia.id}
        onSeleccionar={elegir}
        referencia={referencia.punto}
        gestos="greedy"
        posicionZoom="RIGHT_CENTER"
      />

      <ChipsFiltro
        etiqueta="Zona"
        opciones={opcionesZona}
        valor={zona}
        onCambiar={setZona}
        className="pagina-mapa__chips"
      />

      <div className="pagina-mapa__botones">
        <Link to={rutas.hoy} className="pagina-mapa__boton" aria-label="Ver como lista">
          <Icono nombre="lista" tamano={22} />
        </Link>
        <button
          type="button"
          className="pagina-mapa__boton pagina-mapa__boton--principal"
          aria-label="Usar mi ubicación"
          aria-pressed={referencia.valor === MI_UBICACION}
          onClick={() => referencia.elegir(MI_UBICACION)}
        >
          <Icono nombre="objetivo" tamano={22} />
        </button>
      </div>

      <div className="pagina-mapa__abajo" aria-live="polite">
        {seleccionada ? (
          <div className="pagina-mapa__ficha">
            <button type="button" className="pagina-mapa__cerrar" onClick={() => elegir(null)} aria-label="Cerrar ficha">
              <Icono nombre="cerrar" tamano={16} />
            </button>
            <FichaFarmacia
              farmacia={seleccionada.farmacia}
              estado={seleccionada.estado}
              textoEstado={seleccionada.textoEstado}
              distancia={seleccionada.distancia}
              textoTurno={seleccionada.textoTurno}
              guardada={estaGuardada(seleccionada.farmacia.id)}
              onAlternarGuardada={() => alternarGuardada(seleccionada.farmacia)}
            />
          </div>
        ) : (
          <p className="pagina-mapa__resumen">
            {referencia.valor === MI_UBICACION && (referencia.gps === 'denegada' || referencia.gps === 'error') ? (
              <>
                <strong>No pudimos ver tu ubicación.</strong> Medimos desde {referencia.punto.nombre}.{' '}
                <button type="button" className="pagina-mapa__enlace" onClick={referencia.olvidarGps}>
                  Entendido
                </button>
              </>
            ) : estadoCarga !== 'listo' ? (
              'Cargando las farmacias de turno…'
            ) : visibles.length ? (
              <>
                <strong>
                  {visibles.length} {visibles.length === 1 ? 'farmacia' : 'farmacias'}.
                </strong>{' '}
                Tocá un punto para ver la farmacia.
              </>
            ) : (
              <>
                <strong>Ninguna de turno en esta zona hoy.</strong> Probá con otra zona.
              </>
            )}
          </p>
        )}
      </div>

      <AvisoFlotante abierto={Boolean(aviso)} tipo="exito" onCerrar={() => setAviso(null)}>
        {aviso}
      </AvisoFlotante>
    </div>
  )
}
