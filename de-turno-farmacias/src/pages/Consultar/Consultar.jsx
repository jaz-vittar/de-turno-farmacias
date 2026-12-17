import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Aviso, Boton, Campo, Insignia, Interruptor } from '../../components'
import { zonas } from '../../datos/zonas.js'
import useAhora from '../../hooks/useAhora.js'
import useReferencia from '../../hooks/useReferencia.js'
import useTurnos from '../../hooks/useTurnos.js'
import { enviarConsulta } from '../../servicios/consultas.js'
import { armarFarmaciasDeTurno, esZonaValida, nombreZona, zonaInicial } from '../../utils/deTurno.js'
import { enlaceComoLlegar, enlaceTelefono, formatearDistancia } from '../../utils/formato.js'
import './Consultar.css'

const sugerencias = ['Ibuprofeno 400 mg', 'Paracetamol 1 g', 'Sales de rehidratación', 'Loratadina 10 mg', 'Termómetro digital']

function zonaDeArranque(parametros) {
  const zona = zonaInicial(parametros)
  return esZonaValida(zona) ? zona : zonas[0].valor
}

/** Pestaña Consultar: "¿Quién tiene tu medicamento?" (prueba piloto). */
export default function Consultar() {
  const ahora = useAhora()
  const [parametros] = useSearchParams()
  const { datos } = useTurnos()
  const referencia = useReferencia()
  const cancelar = useRef(null)

  const [medicamento, setMedicamento] = useState(() => parametros.get('medicamento') ?? '')
  const [zona, setZona] = useState(() => zonaDeArranque(parametros))
  const [avisarme, setAvisarme] = useState(false)
  const [problemaAviso, setProblemaAviso] = useState('')
  const [consulta, setConsulta] = useState(null) // { medicamento, zona, farmacias: [fila], respuestas: { id: bool } }

  // Si se sale de la página con la consulta en curso, dejar de esperar respuestas
  useEffect(() => () => cancelar.current?.(), [])

  // Cuando respondieron todas: aviso del navegador si lo pidió y no está mirando la página
  const cantidadRespuestas = consulta ? Object.keys(consulta.respuestas).length : 0
  const terminada = consulta != null && cantidadRespuestas === consulta.farmacias.length
  useEffect(() => {
    if (!terminada || !avisarme || !document.hidden) return
    const cuantas = Object.values(consulta.respuestas).filter(Boolean).length
    new Notification('de turno', {
      body: `${consulta.medicamento}: ${cuantas} de ${consulta.farmacias.length} farmacias lo tienen.`,
    })
    // Solo al terminar, no en cada cambio de la consulta
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terminada])

  // Se consulta a las farmacias de turno de la zona que están abiertas ahora
  const abiertas = armarFarmaciasDeTurno(datos, ahora, referencia.punto).filter(
    (f) => f.farmacia.zona === zona && f.estado === 'abierta',
  )
  const texto = medicamento.trim()

  async function alternarAviso(valor) {
    setProblemaAviso('')
    if (!valor) {
      setAvisarme(false)
      return
    }
    if (!('Notification' in window)) {
      setProblemaAviso('Este navegador no permite avisos. Dejá la página abierta y te mostramos las respuestas acá.')
      return
    }
    const permiso = await Notification.requestPermission()
    if (permiso === 'granted') setAvisarme(true)
    else setProblemaAviso('No nos diste permiso para avisarte. Podés activarlo en la configuración del navegador.')
  }

  function consultar(evento) {
    evento.preventDefault()
    if (!texto || !abiertas.length) return
    const nueva = { medicamento: texto, zona, farmacias: abiertas, respuestas: {} }
    setConsulta(nueva)
    window.scrollTo({ top: 0 })

    cancelar.current = enviarConsulta(
      { medicamento: texto, farmaciaIds: abiertas.map((f) => f.farmacia.id) },
      ({ farmaciaId, tiene }) => {
        setConsulta((actual) => (actual ? { ...actual, respuestas: { ...actual.respuestas, [farmaciaId]: tiene } } : actual))
      },
    )
  }

  function otraConsulta() {
    cancelar.current?.()
    setConsulta(null)
    setMedicamento('')
  }

  const textoBoton = !texto
    ? 'Escribí qué estás buscando'
    : abiertas.length
      ? `Consultar a ${abiertas.length} ${abiertas.length === 1 ? 'farmacia' : 'farmacias'} de turno`
      : 'No hay farmacias abiertas en esta zona'

  return (
    <div className="consultar">
      <title>Consultar un medicamento · de turno</title>

      <header className="consultar__cabecera">
        <Insignia variante="nueva">Prueba piloto</Insignia>
        <h1 className="consultar__titulo">
          ¿Quién tiene <em>tu medicamento</em>?
        </h1>
        <p className="consultar__descripcion">
          Le preguntamos a las farmacias de turno y te contestan sí o no. No pedimos tu nombre ni tu DNI.
        </p>
      </header>

      {consulta ? (
        <Resultados consulta={consulta} onOtra={otraConsulta} />
      ) : (
        <form className="consultar__formulario" onSubmit={consultar} noValidate>
          <div className="consultar__medicamento">
            <Campo
              etiqueta="Medicamento y presentación"
              placeholder="Ej.: ibuprofeno 400 mg"
              autoComplete="off"
              value={medicamento}
              onChange={(e) => setMedicamento(e.target.value)}
            />
            <div className="consultar__sugerencias" role="group" aria-label="Sugerencias">
              {sugerencias.map((sugerencia) => (
                <button key={sugerencia} type="button" className="consultar__sugerencia" onClick={() => setMedicamento(sugerencia)}>
                  {sugerencia}
                </button>
              ))}
            </div>
          </div>

          <Campo etiqueta="Zona" como="select" value={zona} onChange={(e) => setZona(e.target.value)}>
            {zonas.map((z) => (
              <option key={z.valor} value={z.valor}>
                {z.nombreCompleto}
              </option>
            ))}
          </Campo>

          <Interruptor
            className="consultar__avisarme"
            marcado={avisarme}
            onCambiar={alternarAviso}
            etiqueta={
              <span className="consultar__avisarme-textos">
                <span className="consultar__avisarme-titulo">Avisarme cuando respondan</span>
                <span className="consultar__avisarme-detalle">Así no tenés que esperar mirando</span>
              </span>
            }
          />
          {problemaAviso && <Aviso tipo="atencion">{problemaAviso}</Aviso>}

          <Boton type="submit" bloque disabled={!texto || !abiertas.length} className="consultar__enviar">
            {textoBoton}
          </Boton>

          <p className="consultar__legal">
            De Turno solo informa disponibilidad. No vende ni recomienda medicamentos, tratamientos ni dosis.
          </p>
        </form>
      )}
    </div>
  )
}

function Resultados({ consulta, onOtra }) {
  const total = consulta.farmacias.length
  const respondieron = Object.keys(consulta.respuestas).length
  const terminado = respondieron === total

  return (
    <div className="consultar__resultados">
      <section className="consultar__consulta" aria-labelledby="titulo-consulta">
        <p className="etiqueta consultar__consulta-etiqueta">Tu consulta · {nombreZona[consulta.zona]}</p>
        <h2 id="titulo-consulta" className="consultar__consulta-titulo">
          {consulta.medicamento}
        </h2>
        <div
          className="consultar__barra"
          role="progressbar"
          aria-label="Respuestas"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={respondieron}
        >
          <span style={{ width: `${(respondieron / total) * 100}%` }} />
        </div>
        <p className="consultar__progreso" aria-live="polite">
          {terminado ? `${respondieron} de ${total} respondieron` : `Esperando respuestas · ${respondieron} de ${total}`}
        </p>
      </section>

      <ul className="consultar__lista">
        {consulta.farmacias.map(({ farmacia, distancia }) => {
          const respuesta = consulta.respuestas[farmacia.id]
          return (
            <li key={farmacia.id} className="consultar__farmacia">
              <div className="consultar__farmacia-cabecera">
                <div>
                  <h3 className="consultar__farmacia-nombre">{farmacia.nombre}</h3>
                  <p className="consultar__farmacia-detalle">
                    {farmacia.direccion}
                    {distancia != null && ` · ${formatearDistancia(distancia)}`}
                  </p>
                </div>
                {respuesta === undefined ? (
                  <Insignia variante="cerrada">Esperando…</Insignia>
                ) : respuesta ? (
                  <Insignia variante="nueva">Sí, tiene</Insignia>
                ) : (
                  <Insignia variante="noche">No tiene</Insignia>
                )}
              </div>
              {respuesta && (
                <div className="consultar__farmacia-acciones">
                  <Boton href={enlaceComoLlegar(farmacia)} target="_blank" rel="noopener noreferrer">
                    Cómo llegar
                  </Boton>
                  {farmacia.telefono && (
                    <Boton variante="secundario" href={enlaceTelefono(farmacia.telefono)}>
                      Llamar para reservar
                    </Boton>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>

      <p className="consultar__legal">Las respuestas valen por 2 horas. El stock puede cambiar: si podés, llamá antes de salir.</p>

      <Boton variante="secundario" bloque onClick={onOtra} className="consultar__otra">
        Hacer otra consulta
      </Boton>
    </div>
  )
}
