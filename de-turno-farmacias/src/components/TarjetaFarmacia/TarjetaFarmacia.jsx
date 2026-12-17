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
 * farmacia: { nombre, direccion, barrio (o zona), telefono, whatsapp, horario, lat, lng }
 * estado: abierta | abre | cerrada | null (sin insignia, ej: datos guardados sin conexión)
 * textoEstado: pisa el texto de la insignia (ej: "Abre 20:00")
 * distancia: en km
 * compacta: sin botones, para la lista al lado del mapa o sin conexión
 * nota: línea chica al final (ej: "Llamar funciona sin internet")
 * atenuada: la muestra apagada (ej: sin datos guardados)
 * onSeleccionar: si viene, toda la tarjeta se puede tocar (ej: para centrar el mapa)
 * guardada / onAlternarGuardada: el corazón de favoritas (si no viene onAlternarGuardada, no se muestra)
 * rutaFicha: agrega el botón "Ficha ›" (en el celular lleva a la farmacia en el mapa)
 */
export default function TarjetaFarmacia({
  farmacia,
  estado = 'abierta',
  textoEstado,
  distancia,
  seleccionada = false,
  compacta = false,
  nota,
  atenuada = false,
  onSeleccionar,
  guardada = false,
  onAlternarGuardada,
  rutaFicha,
  id,
  className = '',
}) {
  const { nombre, direccion, barrio, zona, telefono, whatsapp, horario } = farmacia
  const lugar = barrio ?? zona

  const clases = [
    'tarjeta-farmacia',
    compacta && 'tarjeta-farmacia--compacta',
    seleccionada && 'tarjeta-farmacia--seleccionada',
    onSeleccionar && 'tarjeta-farmacia--seleccionable',
    atenuada && 'tarjeta-farmacia--atenuada',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const hayCabecera = estado || distancia != null

  return (
    <article id={id} className={clases}>
      {hayCabecera && (
        <div className="tarjeta-farmacia__cabecera">
          {estado && <Insignia variante={estado}>{textoEstado ?? textosEstado[estado]}</Insignia>}
          {distancia != null && (
            <span className="tarjeta-farmacia__distancia">{formatearDistancia(distancia)}</span>
          )}
        </div>
      )}

      <div className="tarjeta-farmacia__titulo">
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
        {onAlternarGuardada && (
          <button
            type="button"
            className={`tarjeta-farmacia__guardar${guardada ? ' tarjeta-farmacia__guardar--activa' : ''}`}
            aria-pressed={guardada}
            aria-label={`Guardar ${nombre} en favoritas`}
            onClick={onAlternarGuardada}
          >
            <Icono nombre="guardado" tamano={20} />
          </button>
        )}
      </div>

      <p className="tarjeta-farmacia__direccion">
        {direccion}
        {lugar && <span className="tarjeta-farmacia__barrio"> · {lugar}</span>}
      </p>

      {horario && <p className="tarjeta-farmacia__horario">{horario}</p>}

      {nota && <p className="tarjeta-farmacia__nota">{nota}</p>}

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
          {/* Con "Ficha", el WhatsApp queda adentro de la ficha */}
          {rutaFicha && (
            <Boton variante="secundario" tamano="chico" iconoDerecha="chevronDerecha" ruta={rutaFicha}>
              Ficha<span className="tarjeta-farmacia__oculto"> de {nombre}</span>
            </Boton>
          )}
          {whatsapp && !rutaFicha && (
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
