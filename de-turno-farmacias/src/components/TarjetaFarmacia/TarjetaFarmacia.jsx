import Boton from '../Boton/Boton.jsx'
import Icono from '../Icono/Icono.jsx'
import Insignia from '../Insignia/Insignia.jsx'
import { enlaceComoLlegar, enlaceTelefono, enlaceWhatsapp, formatearDistancia } from '../../utils/formato.js'
import './TarjetaFarmacia.css'

const textosEstado = {
  abierta: 'Abierta ahora',
  abre: 'Abre pronto',
  cerrada: 'Cerrada',
}

/**
 * farmacia: { nombre, direccion, zona, telefono, whatsapp, horario, lat, lng }
 * estado: abierta | abre | cerrada  ·  textoEstado: pisa el texto (ej: "Abre 20:00")
 * distancia: en km
 * compacta: sin botones, para la lista al lado del mapa
 * onSeleccionar: si viene, toda la tarjeta se puede tocar (ej: para centrar el mapa)
 */
export default function TarjetaFarmacia({
  farmacia,
  estado = 'abierta',
  textoEstado,
  distancia,
  seleccionada = false,
  compacta = false,
  onSeleccionar,
  className = '',
}) {
  const { nombre, direccion, zona, telefono, whatsapp, horario } = farmacia

  const clases = [
    'tarjeta-farmacia',
    compacta && 'tarjeta-farmacia--compacta',
    seleccionada && 'tarjeta-farmacia--seleccionada',
    onSeleccionar && 'tarjeta-farmacia--seleccionable',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <article className={clases}>
      <div className="tarjeta-farmacia__cabecera">
        <Insignia variante={estado}>{textoEstado ?? textosEstado[estado]}</Insignia>
        {distancia != null && (
          <span className="tarjeta-farmacia__distancia">{formatearDistancia(distancia)}</span>
        )}
      </div>

      <h3 className="tarjeta-farmacia__nombre">
        {onSeleccionar ? (
          <button
            type="button"
            className="tarjeta-farmacia__seleccionar"
            aria-pressed={seleccionada}
            onClick={onSeleccionar}
          >
            {nombre}
          </button>
        ) : (
          nombre
        )}
      </h3>

      <p className="tarjeta-farmacia__dato">
        <Icono nombre="ubicacion" tamano={16} />
        <span>
          {direccion}
          {zona && <span className="tarjeta-farmacia__zona"> · {zona}</span>}
        </span>
      </p>

      {horario && (
        <p className="tarjeta-farmacia__dato">
          <Icono nombre="reloj" tamano={16} />
          <span>{horario}</span>
        </p>
      )}

      {!compacta && (
        <div className="tarjeta-farmacia__acciones">
          <Boton
            icono="direccion"
            tamano="chico"
            href={enlaceComoLlegar(farmacia)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Cómo llegar
          </Boton>
          {telefono && (
            <Boton variante="secundario" tamano="chico" icono="telefono" soloIcono href={enlaceTelefono(telefono)}>
              Llamar a {nombre}
            </Boton>
          )}
          {whatsapp && (
            <Boton
              variante="secundario"
              tamano="chico"
              icono="whatsapp"
              soloIcono
              href={enlaceWhatsapp(whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Escribir por WhatsApp a {nombre}
            </Boton>
          )}
        </div>
      )}
    </article>
  )
}
