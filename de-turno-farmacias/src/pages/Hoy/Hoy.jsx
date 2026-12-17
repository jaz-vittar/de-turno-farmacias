import { useState } from 'react'
import { useSearchParams } from 'react-router'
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
  Interruptor,
  MapaFarmacias,
  TarjetaFarmacia,
  Titular,
} from '../../components'
import { lugares, MI_UBICACION } from '../../datos/lugares.js'
import { CLAVE_ZONA, zonas } from '../../datos/zonas.js'
import useAhora from '../../hooks/useAhora.js'
import useGuardadas from '../../hooks/useGuardadas.js'
import useMediaQuery from '../../hooks/useMediaQuery.js'
import useTurnos from '../../hooks/useTurnos.js'
import useUbicacion from '../../hooks/useUbicacion.js'
import { aISO, desdeISO, fechaLarga } from '../../utils/fechas.js'
import { distanciaKm } from '../../utils/geo.js'
import { estadoTurno, esNocturno, textoHorarioCorto, textoTurnoLargo, turnosVigentes } from '../../utils/turnos.js'
import './Hoy.css'

const opcionesZona = [{ valor: 'todas', etiqueta: 'Todas' }, ...zonas]
const ordenZona = Object.fromEntries(zonas.map((z, i) => [z.valor, i]))
const nombreZona = Object.fromEntries(zonas.map((z) => [z.valor, z.etiqueta]))
const formatoHora = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit' })

function zonaInicial(parametros) {
  const desdeUrl = parametros.get('zona')
  if (desdeUrl && ordenZona[desdeUrl] != null) return desdeUrl
  try {
    const guardada = localStorage.getItem(CLAVE_ZONA)
    if (guardada && ordenZona[guardada] != null) return guardada
  } catch {
    // sin almacenamiento
  }
  return 'todas'
}

function diaInicial(parametros, hoy) {
  const dia = parametros.get('dia')
  return dia && /^\d{4}-\d{2}-\d{2}$/.test(dia) && dia >= hoy ? dia : hoy
}

/** Una fila por farmacia de turno ahora, con su estado y distancia. Si hay dos turnos (ayer y hoy), gana el abierto. */
function armarFarmaciasDeTurno(datos, ahora, punto) {
  if (!datos) return []
  const porId = Object.fromEntries(datos.farmacias.map((f) => [f.id, f]))
  const resultado = new Map()

  for (const turno of turnosVigentes(datos.turnos, ahora)) {
    const farmacia = porId[turno.farmaciaId]
    if (!farmacia) continue
    const { estado, texto } = estadoTurno(turno, ahora)
    if (estado === 'cerrada') continue
    const anterior = resultado.get(farmacia.id)
    if (anterior?.estado === 'abierta') continue
    resultado.set(farmacia.id, {
      farmacia,
      turno,
      estado,
      textoEstado: texto,
      textoTurno: textoTurnoLargo(turno, ahora),
      distancia: distanciaKm(punto, farmacia),
    })
  }

  return [...resultado.values()].sort((a, b) => (a.distancia ?? 0) - (b.distancia ?? 0))
}

export default function Hoy() {
  const ahora = useAhora()
  const hoy = aISO(ahora)
  const [parametros] = useSearchParams()
  const esEscritorio = useMediaQuery('(min-width: 768px)')
  const { datos, estado: estadoCarga, reintentar } = useTurnos()
  const ubicacion = useUbicacion()
  const { estaGuardada, alternar } = useGuardadas()

  const [zona, setZona] = useState(() => zonaInicial(parametros))
  const [soloAbiertas, setSoloAbiertas] = useState(false)
  const [referencia, setReferencia] = useState('centro')
  const [seleccionadaId, setSeleccionadaId] = useState(null)
  const [dia, setDia] = useState(() => diaInicial(parametros, aISO(new Date())))
  const [avisoFlotante, setAvisoFlotante] = useState(null)

  // Punto desde donde se mide la distancia
  const centro = lugares[0]
  const usandoGps = referencia === MI_UBICACION && ubicacion.estado === 'ok'
  const lugarElegido = lugares.find((l) => l.valor === referencia) ?? centro
  const punto = usandoGps
    ? { ...ubicacion.posicion, nombre: 'tu ubicación', etiqueta: 'Vos estás acá' }
    : { ...lugarElegido, etiqueta: `Referencia: ${lugarElegido.etiqueta}` }

  const deTurno = armarFarmaciasDeTurno(datos, ahora, punto)
  const deLaZona = zona === 'todas' ? deTurno : deTurno.filter((f) => f.farmacia.zona === zona)
  const abiertasEnZona = deLaZona.filter((f) => f.estado === 'abierta')
  const visibles = soloAbiertas ? abiertasEnZona : deLaZona
  const seleccionada = visibles.find((f) => f.farmacia.id === seleccionadaId) ?? (esEscritorio ? visibles[0] : null)

  // Calendario
  const dias = Array.from({ length: 7 }, (_, i) => {
    const fecha = new Date(ahora)
    fecha.setDate(fecha.getDate() + i)
    return { fecha: aISO(fecha) }
  })
  const filasCalendario = (datos?.turnos ?? [])
    .filter((turno) => turno.fecha === dia)
    .map((turno) => ({ turno, farmacia: datos.farmacias.find((f) => f.id === turno.farmaciaId) }))
    .filter(({ farmacia }) => farmacia)
    .sort((a, b) => ordenZona[a.farmacia.zona] - ordenZona[b.farmacia.zona] || a.farmacia.nombre.localeCompare(b.farmacia.nombre))
    .map(({ turno, farmacia }) => ({
      id: `${farmacia.id}-${turno.fecha}`,
      farmacia: farmacia.nombre,
      direccion: farmacia.direccion,
      zona: nombreZona[farmacia.zona],
      horario: textoHorarioCorto(turno),
      nocturno: esNocturno(turno),
    }))

  function cambiarReferencia(valor) {
    setReferencia(valor)
    if (valor === MI_UBICACION) ubicacion.pedir()
  }

  function seleccionarDesdeMapa(id) {
    setSeleccionadaId(id)
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(`farmacia-${id}`)?.scrollIntoView({ block: 'nearest', behavior: reducir ? 'auto' : 'smooth' })
  }

  function alternarGuardada(farmacia) {
    const quedoGuardada = alternar(farmacia.id)
    setAvisoFlotante({
      tipo: quedoGuardada ? 'exito' : 'neutro',
      texto: quedoGuardada ? `Listo: guardamos ${farmacia.nombre} en tus favoritas.` : `Sacamos ${farmacia.nombre} de tus favoritas.`,
    })
  }

  async function compartirDia() {
    const url = `${window.location.origin}/?dia=${dia}`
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

  function consultarMedicamento() {
    setAvisoFlotante({
      tipo: 'info',
      texto: 'La consulta de disponibilidad llega con la prueba piloto. ¡Gracias por probarla!',
    })
  }

  const textoUbicacion =
    referencia === MI_UBICACION && ubicacion.estado === 'buscando' ? 'buscando tu ubicación…' : punto.nombre

  return (
    <div className="hoy">
      <title>Farmacias de turno hoy en Tucumán · de turno</title>

      <Titular
        antetitulo={`${fechaLarga(ahora).replace(',', '')} · ${formatoHora.format(ahora)}`}
        descripcion={
          estadoCarga === 'listo'
            ? `${deLaZona.length} farmacias de turno · ${abiertasEnZona.length} abiertas ahora · ordenadas por distancia desde ${textoUbicacion}.`
            : 'Buscando las farmacias de turno…'
        }
        acciones={
          <Campo
            etiqueta="Buscar cerca de"
            como="select"
            className="hoy__referencia"
            value={referencia}
            onChange={(e) => cambiarReferencia(e.target.value)}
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

      {referencia === MI_UBICACION && (ubicacion.estado === 'denegada' || ubicacion.estado === 'error') && (
        <Aviso tipo="atencion" onCerrar={() => setReferencia('centro')}>
          {ubicacion.estado === 'denegada'
            ? 'No tenemos permiso para ver tu ubicación. Activalo en el navegador o elegí un punto de la lista.'
            : 'No pudimos encontrar tu ubicación. Mientras, medimos desde el Centro.'}
        </Aviso>
      )}

      <div className="hoy__filtros">
        <ChipsFiltro etiqueta="Zona" opciones={opcionesZona} valor={zona} onCambiar={setZona} />
        <Interruptor etiqueta="Solo abiertas ahora" marcado={soloAbiertas} onCambiar={setSoloAbiertas} />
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
          titulo={soloAbiertas && deLaZona.length ? 'Ninguna abierta ahora' : 'Sin turnos en esta zona hoy'}
          descripcion={
            soloAbiertas && deLaZona.length
              ? `Hay ${deLaZona.length} de turno que abren más tarde. ${deLaZona[0].farmacia.nombre}: ${deLaZona[0].textoEstado.toLowerCase()}.`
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
                  seleccionada={esEscritorio && seleccionada?.farmacia.id === fila.farmacia.id}
                  onSeleccionar={esEscritorio ? () => setSeleccionadaId(fila.farmacia.id) : undefined}
                />
              </li>
            ))}
          </ul>

          {/* El mapa solo en computadora; en el celular está en la sección Mapa */}
          {esEscritorio && (
            <MapaFarmacias
              className="hoy__mapa"
              puntos={visibles.map((f) => ({ id: f.farmacia.id, nombre: f.farmacia.nombre, lat: f.farmacia.lat, lng: f.farmacia.lng, estado: f.estado }))}
              seleccionadaId={seleccionada?.farmacia.id}
              onSeleccionar={seleccionarDesdeMapa}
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

      <BannerConsulta zonas={zonas} onConsultar={consultarMedicamento} />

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
