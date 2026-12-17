import { useId, useState } from 'react'
import Boton from '../Boton/Boton.jsx'
import Campo from '../Campo/Campo.jsx'
import Insignia from '../Insignia/Insignia.jsx'
import './BannerConsulta.css'

/**
 * Bloque "¿Quién tiene tu medicamento?" (Etapa 2).
 * zonas: [{ valor, nombreCompleto }]
 * onConsultar: ({ medicamento, zona }) => void
 */
export default function BannerConsulta({ zonas = [], onConsultar, insignia = 'Prueba piloto', id, className = '' }) {
  const idTitulo = useId()
  const [medicamento, setMedicamento] = useState('')
  const [zona, setZona] = useState(zonas[0]?.valor ?? '')
  const [error, setError] = useState('')

  function enviar(evento) {
    evento.preventDefault()
    const texto = medicamento.trim()
    if (!texto) {
      setError('Escribí qué medicamento buscás.')
      return
    }
    setError('')
    onConsultar?.({ medicamento: texto, zona })
  }

  return (
    <section id={id} className={`banner-consulta ${className}`.trim()} aria-labelledby={idTitulo}>
      <div className="banner-consulta__textos">
        {insignia && <Insignia variante="nueva">{insignia}</Insignia>}
        <h2 id={idTitulo} className="banner-consulta__titulo">
          ¿Quién tiene <em>tu medicamento</em>?
        </h2>
        <p className="banner-consulta__descripcion">
          Le preguntamos a las farmacias de turno y te contestan sí o no. No pedimos nombre ni DNI. Solo
          informamos disponibilidad: no indicamos tratamientos ni dosis.
        </p>
      </div>

      <form className="banner-consulta__formulario" onSubmit={enviar} noValidate>
        <Campo
          etiqueta="Medicamento"
          etiquetaOculta
          className="banner-consulta__medicamento"
          placeholder="Ej: ibuprofeno 400 mg"
          value={medicamento}
          onChange={(e) => setMedicamento(e.target.value)}
          autoComplete="off"
          error={error}
        />
        {zonas.length > 0 && (
          <Campo etiqueta="Zona" etiquetaOculta como="select" value={zona} onChange={(e) => setZona(e.target.value)}>
            {zonas.map((z) => (
              <option key={z.valor} value={z.valor}>
                {z.nombreCompleto ?? z.etiqueta}
              </option>
            ))}
          </Campo>
        )}
        <Boton type="submit" variante="lima">
          Consultar a las de turno
        </Boton>
      </form>
    </section>
  )
}
