import Boton from '../Boton/Boton.jsx'
import Icono from '../Icono/Icono.jsx'
import Insignia from '../Insignia/Insignia.jsx'
import { enlaceComoLlegar, enlaceTelefono, enlaceWhatsapp, formatearDistancia } from '../../utils/formato.js'
import './FichaFarmacia.css'

/**
 * Ficha completa de una farmacia (la que aparece sobre el mapa).
 * farmacia: { nombre, direccion, barrio, telefono, whatsapp, horarioHabitual, lat, lng }
 * estado / textoEstado: como en TarjetaFarmacia  ·  textoTurno: "De turno hoy 8:00 a mañana 8:00 · 24 h"
 * guardada / onAlternarGuardada: el corazón de favoritas (si no viene onAlternarGuardada, no se muestra)
 */
export default function FichaFarmacia({
  farmacia,
  estado = 'abierta',
  textoEstado,
  distancia,
  textoTurno,
  guardada = false,
  onAlternarGuardada,
  className = '',
}) {
  const { nombre, direccion, barrio, telefono, whatsapp, horarioHabitual } = farmacia
  const textoInsignia = [textoEstado, distancia != null && formatearDistancia(distancia)].filter(Boolean).join(' · ')

  return (
    <article className={`ficha-farmacia ${className}`.trim()}>
      <div className="ficha-farmacia__cabecera">
        <div>
          {textoInsignia && <Insignia variante={estado}>{textoInsignia}</Insignia>}
          <h3 className="ficha-farmacia__nombre">{nombre}</h3>
          <p className="ficha-farmacia__direccion">
            {direccion}
            {barrio && ` · ${barrio}`}
          </p>
        </div>
        {onAlternarGuardada && (
          <button
            type="button"
            className={`ficha-farmacia__guardar${guardada ? ' ficha-farmacia__guardar--activa' : ''}`}
            aria-pressed={guardada}
            aria-label={`Guardar ${nombre} en favoritas`}
            onClick={onAlternarGuardada}
          >
            <Icono nombre="guardado" tamano={18} />
          </button>
        )}
      </div>

      <dl className="ficha-farmacia__datos">
        {textoTurno && (
          <div>
            <dt className="ficha-farmacia__oculto">Turno</dt>
            <dd>{textoTurno}</dd>
          </div>
        )}
        {horarioHabitual && (
          <div>
            <dt>Horario habitual:</dt>
            <dd>{horarioHabitual}</dd>
          </div>
        )}
        {telefono && (
          <div>
            <dt>Tel:</dt>
            <dd>
              <a href={enlaceTelefono(telefono)}>{telefono}</a>
            </dd>
          </div>
        )}
      </dl>

      <div className="ficha-farmacia__acciones">
        <Boton tamano="chico" href={enlaceComoLlegar(farmacia)} target="_blank" rel="noopener noreferrer">
          Cómo llegar
        </Boton>
        {telefono && (
          <Boton tamano="chico" variante="secundario" href={enlaceTelefono(telefono)}>
            Llamar
          </Boton>
        )}
        {whatsapp && (
          <Boton
            tamano="chico"
            variante="secundario"
            href={enlaceWhatsapp(whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </Boton>
        )}
      </div>
    </article>
  )
}
