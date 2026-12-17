import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router'
import {
  Aviso,
  AvisoFlotante,
  BannerConsulta,
  Boton,
  CalendarioTurnos,
  Campo,
  ChipsFiltro,
  EstadoVacio,
  FichaFarmacia,
  Icono,
  Insignia,
  Interruptor,
  MapaFarmacias,
  TarjetaFarmacia,
  Titular,
} from '../../components'
import { feriados } from '../../datos/feriados.js'
import { lugares, MI_UBICACION } from '../../datos/lugares.js'
import { rutaFarmaciaEnMapa, rutas } from '../../datos/navegacion.js'
import { zonas } from '../../datos/zonas.js'
import useAhora from '../../hooks/useAhora.js'
import useGuardadas from '../../hooks/useGuardadas.js'
import useMediaQuery from '../../hooks/useMediaQuery.js'
import useReferencia from '../../hooks/useReferencia.js'
import useTurnos from '../../hooks/useTurnos.js'
import { armarFarmaciasDeTurno, filasDelDia, opcionesZona, zonaInicial } from '../../utils/deTurno.js'
import { aISO, desdeISO, fechaLarga } from '../../utils/fechas.js'
import { desplazarA } from '../../utils/rutas.js'
import { horaCorta } from '../../utils/turnos.js'
import './Hoy.css'

const formatoHora = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit' })

// En el celular estas secciones tienen su propia pestaña
const seccionesConPagina = { mapa: rutas.paginaMapa, calendario: rutas.paginaCalendario, consultar: rutas.consultar }

function diaInicial(parametros, hoy) {
  const dia = parametros.get('dia')
  return dia && /^\d{4}-\d{2}-\d{2}$/.test(dia) && dia >= hoy ? dia : hoy
}

export default function Hoy() {
  const ahora = useAhora()
  const hoy = aISO(ahora)
  const [parametros, setParametros] = useSearchParams()
  const { hash } = useLocation()
  const navegar = useNavigate()
  const esEscritorio = useMediaQuery('(min-width: 768px)')
  const { datos, estado: estadoCarga, reintentar } = useTurnos()
  const referencia = useReferencia()
  const { guardadas, estaGuardada, alternar } = useGuardadas()

  const [zona, setZona] = useState(() => zonaInicial(parametros))
  const [soloAbiertas, setSoloAbiertas] = useState(false)
  const [dia, setDia] = useState(() => diaInicial(parametros, aISO(new Date())))
  const [avisoFlotante, setAvisoFlotante] = useState(null)

  const punto = referencia.punto
  const deTurno = armarFarmaciasDeTurno(datos, ahora, punto)
  // Filtro por zona o por guardadas (si se sacan todas las guardadas, vuelve a "Todas")
  const opcionesFiltro = guardadas.length
    ? [opcionesZona[0], { valor: 'guardadas', etiqueta: `Guardadas (${guardadas.length})` }, ...opcionesZona.slice(1)]
    : opcionesZona
  const filtro = zona === 'guardadas' && !guardadas.length ? 'todas' : zona
  const deLaZona = deTurno.filter((f) => {
    if (filtro === 'todas') return true
    if (filtro === 'guardadas') return guardadas.includes(f.farmacia.id)
    return f.farmacia.zona === filtro
  })
  const abiertasEnZona = deLaZona.filter((f) => f.estado === 'abierta')
  const visibles = soloAbiertas ? abiertasEnZona : deLaZona
  const proximaEnAbrir = deLaZona
    .filter((f) => f.estado === 'abre')
    .sort((a, b) => a.turno.desde.localeCompare(b.turno.desde))[0]
  // La farmacia elegida vive en la URL (?farmacia=id): así "Ver en el mapa" funciona desde cualquier página.
  // Se busca entre todas las de turno, por si los filtros la ocultan de la lista.
  const seleccionadaId = parametros.get('farmacia')
  const seleccionada = deTurno.find((f) => f.farmacia.id === seleccionadaId) ?? (esEscritorio ? visibles[0] : null)
  const puntosMapa = [...visibles, ...(seleccionada && !visibles.includes(seleccionada) ? [seleccionada] : [])]
    .map((f) => ({
      id: f.farmacia.id,
      nombre: f.farmacia.nombre,
      lat: f.farmacia.lat,
      lng: f.farmacia.lng,
      estado: f.estado,
    }))
    // Las farmacias recién cargadas en el panel todavía no tienen ubicación en el mapa
    .filter((p) => p.lat != null && p.lng != null)

  // Al llegar con una sección en la URL (/#calendario), bajar hasta ella cuando ya se dibujó
  useEffect(() => {
    if (esEscritorio && hash && estadoCarga === 'listo') desplazarA(hash.slice(1))
  }, [hash, estadoCarga, esEscritorio])

  // Al elegir una farmacia (desde el mapa o desde "Tus guardadas"), mostrar su tarjeta en la lista
  useEffect(() => {
    if (!seleccionadaId || estadoCarga !== 'listo') return
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document
      .getElementById(`farmacia-${seleccionadaId}`)
      ?.scrollIntoView({ block: 'nearest', behavior: reducir ? 'auto' : 'smooth' })
  }, [seleccionadaId, estadoCarga])

  // En el celular, /#mapa y compañía van a su pestaña
  const paginaDeSeccion = seccionesConPagina[hash.slice(1)]
  if (!esEscritorio && paginaDeSeccion) return <Navigate to={paginaDeSeccion} replace />

  // Calendario (solo computadora; en el celular es la pestaña Calendario)
  const dias = Array.from({ length: 7 }, (_, i) => {
    const fecha = new Date(ahora)
    fecha.setDate(fecha.getDate() + i)
    const iso = aISO(fecha)
    return { fecha: iso, feriado: feriados.find((f) => f.fecha === iso)?.nombre }
  })
  const filasCalendario = filasDelDia(datos, dia)

  function seleccionar(id) {
    setParametros(
      (actuales) => {
        const nuevos = new URLSearchParams(actuales)
        nuevos.set('farmacia', id)
        return nuevos
      },
      { replace: true },
    )
  }

  function alternarGuardada(farmacia) {
    const quedoGuardada = alternar(farmacia.id)
    setAvisoFlotante({
      tipo: quedoGuardada ? 'exito' : 'neutro',
      texto: quedoGuardada ? `Listo: guardamos ${farmacia.nombre} en tus favoritas.` : `Sacamos ${farmacia.nombre} de tus favoritas.`,
    })
  }

  async function compartirDia() {
    const url = `${window.location.origin}/?dia=${dia}#calendario`
    const texto = `Farmacias de turno del ${fechaLarga(desdeISO(dia))} en Tucumán`
    if (navigator.share) {
      try {
        await navigator.share({ title: 'de turno', text: texto, url })
      } catch {
        // La persona cerró el menú de compartir
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setAvisoFlotante({ tipo: 'exito', texto: 'Copiamos el link del día. Ya lo podés pegar donde quieras.' })
    } catch {
      setAvisoFlotante({ tipo: 'error', texto: 'No pudimos copiar el link. Probá de nuevo.' })
    }
  }

  function consultarMedicamento({ medicamento, zona: zonaConsulta }) {
    navegar(`${rutas.consultar}?${new URLSearchParams({ medicamento, zona: zonaConsulta })}`)
  }

  const textoSoloAbiertas = proximaEnAbrir
    ? `Oculta las de turno noche hasta las ${horaCorta(proximaEnAbrir.turno.desde)}`
    : 'Muestra solo las que atienden en este momento'

  return (
    <div className="hoy">
      <title>Farmacias de turno hoy en Tucumán · de turno</title>

      <Titular
        antetitulo={`${fechaLarga(ahora).replace(',', '')} · ${formatoHora.format(ahora)}`}
        descripcion={
          estadoCarga === 'listo'
            ? `${deLaZona.length} de turno · ${abiertasEnZona.length} abiertas ahora · ordenadas por distancia desde ${referencia.texto}.`
            : 'Buscando las farmacias de turno…'
        }
        acciones={
          // En el celular este selector está en el encabezado ("Centro ⌄")
          <Campo
            etiqueta="Buscar cerca de"
            como="select"
            className="hoy__referencia"
            value={referencia.valor}
            onChange={(e) => referencia.elegir(e.target.value)}
          >
            <option value={MI_UBICACION}>Mi ubicación</option>
            {lugares.map((lugar) => (
              <option key={lugar.valor} value={lugar.valor}>
                {lugar.etiqueta}
              </option>
            ))}
          </Campo>
        }
      >
        Farmacias de turno <em>hoy</em>
      </Titular>

      {referencia.valor === MI_UBICACION && (referencia.gps === 'denegada' || referencia.gps === 'error') && (
        <Aviso tipo="atencion" onCerrar={referencia.olvidarGps}>
          {referencia.gps === 'denegada'
            ? 'No tenemos permiso para ver tu ubicación. Activalo en el navegador o elegí un punto de la lista.'
            : `No pudimos encontrar tu ubicación. Mientras, medimos desde ${punto.nombre}.`}
        </Aviso>
      )}

      <div id="mapa" className="hoy__filtros">
        <ChipsFiltro etiqueta="Zona" opciones={opcionesFiltro} valor={filtro} onCambiar={setZona} />
        <Interruptor
          className="hoy__solo-abiertas"
          etiqueta={
            <span className="hoy__solo-abiertas-textos">
              <span className="hoy__solo-abiertas-titulo">Solo abiertas ahora</span>
              <span className="hoy__solo-abiertas-detalle">{textoSoloAbiertas}</span>
            </span>
          }
          marcado={soloAbiertas}
          onCambiar={setSoloAbiertas}
        />
      </div>

      {estadoCarga === 'cargando' && (
        <p className="hoy__cargando" role="status">
          Cargando los turnos de hoy…
        </p>
      )}

      {estadoCarga === 'error' && (
        <EstadoVacio
          tono="error"
          icono="alerta"
          titulo="No pudimos cargar los turnos"
          descripcion="Hubo un problema de nuestro lado. No es tu conexión."
        >
          <Boton tamano="chico" icono="recargar" onClick={reintentar}>
            Reintentar
          </Boton>
        </EstadoVacio>
      )}

      {estadoCarga === 'listo' && visibles.length === 0 && (
        <EstadoVacio
          icono={soloAbiertas && deLaZona.length ? 'luna' : 'info'}
          colorIcono="info"
          titulo={soloAbiertas && deLaZona.length ? 'Ninguna abierta ahora' : filtro === 'guardadas' ? 'Tus guardadas no están de turno hoy' : 'Sin turnos en esta zona hoy'}
          descripcion={
            soloAbiertas && deLaZona.length
              ? proximaEnAbrir
                ? `La próxima es ${proximaEnAbrir.farmacia.nombre}: ${proximaEnAbrir.textoEstado.toLowerCase()}.`
                : 'Las de turno de hoy ya cerraron. Mirá el calendario para ver las de mañana.'
              : 'Probá con otra zona: las del Gran Tucumán quedan cerca.'
          }
        >
          {soloAbiertas && deLaZona.length ? (
            <Boton tamano="chico" onClick={() => setSoloAbiertas(false)}>
              Ver todas las de turno
            </Boton>
          ) : (
            <Boton tamano="chico" onClick={() => setZona('todas')}>
              Ver todas las zonas
            </Boton>
          )}
        </EstadoVacio>
      )}

      {estadoCarga === 'listo' && visibles.length > 0 && (
        <div className="hoy__explorador">
          <ul className="hoy__lista" aria-label="Farmacias de turno">
            {visibles.map((fila) => (
              <li key={fila.farmacia.id}>
                <TarjetaFarmacia
                  id={`farmacia-${fila.farmacia.id}`}
                  farmacia={{ ...fila.farmacia, horario: fila.textoTurno }}
                  estado={fila.estado}
                  textoEstado={fila.textoEstado}
                  distancia={fila.distancia}
                  compacta={esEscritorio}
                  seleccionada={seleccionada?.farmacia.id === fila.farmacia.id}
                  onSeleccionar={esEscritorio ? () => seleccionar(fila.farmacia.id) : undefined}
                  guardada={estaGuardada(fila.farmacia.id)}
                  onAlternarGuardada={() => alternarGuardada(fila.farmacia)}
                  rutaFicha={esEscritorio ? undefined : rutaFarmaciaEnMapa(fila.farmacia.id, true)}
                />
              </li>
            ))}
          </ul>

          {/* El mapa solo en computadora; en el celular está en la pestaña Mapa */}
          {esEscritorio && (
            <MapaFarmacias
              className="hoy__mapa"
              puntos={puntosMapa}
              seleccionadaId={seleccionada?.farmacia.id}
              onSeleccionar={seleccionar}
              referencia={punto}
            >
              {seleccionada && (
                <FichaFarmacia
                  farmacia={seleccionada.farmacia}
                  estado={seleccionada.estado}
                  textoEstado={seleccionada.textoEstado}
                  distancia={seleccionada.distancia}
                  textoTurno={seleccionada.textoTurno}
                  guardada={estaGuardada(seleccionada.farmacia.id)}
                  onAlternarGuardada={() => alternarGuardada(seleccionada.farmacia)}
                />
              )}
            </MapaFarmacias>
          )}
        </div>
      )}

      {esEscritorio ? (
        <>
          {estadoCarga === 'listo' && (
            <CalendarioTurnos
              id="calendario"
              dias={dias}
              seleccionado={dia}
              onSeleccionar={setDia}
              hoy={hoy}
              turnos={filasCalendario}
              onCompartir={compartirDia}
            />
          )}
          <BannerConsulta id="consultar" zonas={zonas} onConsultar={consultarMedicamento} />
        </>
      ) : (
        <>
          <Link to={rutas.consultar} className="hoy__consulta">
            <Insignia variante="nueva">Nuevo · Prueba piloto</Insignia>
            <span className="hoy__consulta-titulo">
              ¿Buscás un medicamento <em>puntual</em>?
            </span>
            <span className="hoy__consulta-texto">Preguntale a las farmacias de turno si lo tienen, antes de salir.</span>
            <span className="hoy__consulta-accion">
              Hacer una consulta <Icono nombre="flechaDerecha" tamano={18} />
            </span>
          </Link>
          <p className="hoy__nota">
            <Icono nombre="info" tamano={18} />
            <span>
              Turnos según el cronograma oficial de la provincia. Ante una urgencia, llamá antes de ir. Datos de
              ejemplo en este prototipo.
            </span>
          </p>
        </>
      )}

      <AvisoFlotante
        abierto={Boolean(avisoFlotante)}
        tipo={avisoFlotante?.tipo}
        onCerrar={() => setAvisoFlotante(null)}
      >
        {avisoFlotante?.texto}
      </AvisoFlotante>
    </div>
  )
}
