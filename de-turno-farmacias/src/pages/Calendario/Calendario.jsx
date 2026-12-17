import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { AvisoFlotante, Boton, ChipsFiltro, Insignia, ListaTurnosDia, SelectorDias, Titular } from '../../components'
import { feriados } from '../../datos/feriados.js'
import { rutaFarmaciaEnMapa, rutas } from '../../datos/navegacion.js'
import useAhora from '../../hooks/useAhora.js'
import useTurnos from '../../hooks/useTurnos.js'
import { filasDelDia, opcionesZona, zonaInicial } from '../../utils/deTurno.js'
import { aISO, desdeISO, fechaLarga } from '../../utils/fechas.js'
import './Calendario.css'

const DIAS = 14
const formatoTitulo = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long' })
const mayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1)

/** Pestaña Calendario: los turnos de los próximos 14 días, día por día. */
export default function Calendario() {
  const ahora = useAhora()
  const hoy = aISO(ahora)
  const [parametros] = useSearchParams()
  const { datos, estado: estadoCarga } = useTurnos()
  const [zona, setZona] = useState(() => zonaInicial(parametros))
  const [dia, setDia] = useState(() => {
    const pedido = parametros.get('dia')
    return pedido && /^\d{4}-\d{2}-\d{2}$/.test(pedido) && pedido >= aISO(new Date()) ? pedido : aISO(new Date())
  })
  const [aviso, setAviso] = useState(null)

  const dias = Array.from({ length: DIAS }, (_, i) => {
    const fecha = new Date(ahora)
    fecha.setDate(fecha.getDate() + i)
    const iso = aISO(fecha)
    return { fecha: iso, feriado: feriados.find((f) => f.fecha === iso)?.nombre }
  })
  const feriado = feriados.find((f) => f.fecha === dia)
  const fecha = desdeISO(dia)
  const titulo = dia === hoy ? `Hoy, ${formatoTitulo.format(fecha)}` : mayuscula(fechaLarga(fecha).replace(',', ''))
  const filas = filasDelDia(datos, dia).filter((f) => zona === 'todas' || f.valorZona === zona)

  async function compartir() {
    const url = `${window.location.origin}${rutas.paginaCalendario}?dia=${dia}`
    const texto = `Farmacias de turno del ${fechaLarga(fecha)} en Tucumán`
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
      setAviso({ tipo: 'exito', texto: 'Copiamos el link del día. Ya lo podés pegar donde quieras.' })
    } catch {
      setAviso({ tipo: 'error', texto: 'No pudimos copiar el link. Probá de nuevo.' })
    }
  }

  return (
    <div className="calendario">
      <title>Calendario de turnos · de turno</title>

      <Titular antetitulo={`Próximos ${DIAS} días`} descripcion="Planificá el fin de semana o un feriado.">
        Calendario de <em>turnos</em>
      </Titular>

      <SelectorDias dias={dias} seleccionado={dia} onSeleccionar={setDia} hoy={hoy} className="calendario__dias" />

      <section className="calendario__dia" aria-labelledby="titulo-dia" aria-live="polite">
        <h2 id="titulo-dia" className="calendario__titulo">
          {titulo}
        </h2>
        {feriado && <Insignia variante="noche">Feriado · {feriado.nombre}</Insignia>}

        <ChipsFiltro etiqueta="Zona" opciones={opcionesZona} valor={zona} onCambiar={setZona} />

        {estadoCarga === 'listo' ? (
          <ListaTurnosDia
            turnos={filas}
            rutaFarmacia={(turno) => rutaFarmaciaEnMapa(turno.farmaciaId, true)}
            textoVacio={
              zona === 'todas'
                ? 'Todavía no hay turnos cargados para este día.'
                : 'No hay turnos cargados en esta zona para este día.'
            }
          />
        ) : (
          <p className="calendario__cargando" role="status">
            Cargando los turnos…
          </p>
        )}

        {filas.length > 0 && (
          <Boton variante="secundario" icono="compartir" bloque onClick={compartir} className="calendario__compartir">
            Compartir los turnos de este día
          </Boton>
        )}
      </section>

      <AvisoFlotante abierto={Boolean(aviso)} tipo={aviso?.tipo} onCerrar={() => setAviso(null)}>
        {aviso?.texto}
      </AvisoFlotante>
    </div>
  )
}
