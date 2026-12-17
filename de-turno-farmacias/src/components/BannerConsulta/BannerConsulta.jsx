import { useId, useState } from 'react'
import Boton from '../Boton/Boton.jsx'
import Campo from '../Campo/Campo.jsx'
import Insignia from '../Insignia/Insignia.jsx'
import './BannerConsulta.css'

/**
 * Bloque "¿Quién tiene tu medicamento?" (Etapa 2).
 * zonas: [{ valor, etiqueta }]
 * onConsultar: ({ medicamento, zona }) => void
 */
export default function BannerConsulta({ zonas = [], onConsultar, insignia = 'Próximamente', className = '' }) {
  const idTitulo = useId()
  const [medicamento, setMedicamento] = useState('')
  const [zona, setZona] = useState(zonas[0]?.valor ?? '')

  function enviar(evento) {
    evento.preventDefault()
    const texto = medicamento.trim()
    if (!texto) return
    onConsultar?.({ medicamento: texto, zona })
  }

  return (
    <section className={`banner-consulta ${className}`.trim()} aria-labelledby={idTitulo}>
      <div className="banner-consulta__textos">
        {insignia && <Insignia variante="nueva">{insignia}</Insignia>}
        <h2 id={idTitulo} className="banner-consulta__titulo">
          ¿Quién tiene <em>tu medicamento</em>?
        </h2>
        <p className="banner-consulta__descripcion">
          Le preguntamos a las farmacias de turno y te mostramos cuál lo tiene, sin que tengas que salir a buscar.
        </p>
      </div>

      <form className="banner-consulta__formulario" onSubmit={enviar}>
        <Campo
          etiqueta="Medicamento"
          placeholder="Ej: amoxicilina 500"
          value={medicamento}
          onChange={(e) => setMedicamento(e.target.value)}
          autoComplete="off"
          required
        />
        {zonas.length > 0 && (
          <Campo etiqueta="Zona" como="select" value={zona} onChange={(e) => setZona(e.target.value)}>
            {zonas.map((z) => (
              <option key={z.valor} value={z.valor}>
                {z.etiqueta}
              </option>
            ))}
          </Campo>
        )}
        <Boton type="submit" variante="lima" icono="buscar" bloque>
          Consultar a las de turno
        </Boton>
        <p className="banner-consulta__legal">
          Solo informamos disponibilidad. No indicamos tratamientos ni dosis y no guardamos tu nombre ni tu DNI.
        </p>
      </form>
    </section>
  )
}
