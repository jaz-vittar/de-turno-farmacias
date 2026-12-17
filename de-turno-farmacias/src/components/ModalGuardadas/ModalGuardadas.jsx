import Boton from '../Boton/Boton.jsx'
import Icono from '../Icono/Icono.jsx'
import Modal from '../Modal/Modal.jsx'
import { enlaceTelefono } from '../../utils/formato.js'
import './ModalGuardadas.css'

/**
 * Ventana "Tus guardadas".
 * items: [{ farmacia, deTurnoHoy, textoHoy, proximoTurno }]  (ver utils/guardadas.js)
 * onQuitar(id): saca la farmacia de favoritas
 * rutaMapa(id): a dónde lleva "Ver en el mapa"
 * cargando: todavía no llegaron los datos de turnos
 */
export default function ModalGuardadas({ abierto, onCerrar, items = [], onQuitar, rutaMapa, cargando = false }) {
  return (
    <Modal
      abierto={abierto}
      onCerrar={onCerrar}
      titulo={
        <>
          Tus <em>guardadas</em>
        </>
      }
    >
      {cargando && <p className="modal-guardadas__vacio">Cargando tus farmacias…</p>}

      {!cargando && items.length === 0 && (
        <p className="modal-guardadas__vacio">
          Todavía no guardaste ninguna. Tocá el corazón en una farmacia y la vas a ver acá, con su próximo turno.
        </p>
      )}

      {!cargando && items.length > 0 && (
        <ul className="modal-guardadas__lista">
          {items.map(({ farmacia, deTurnoHoy, textoHoy, proximoTurno }) => (
            <li key={farmacia.id} className="modal-guardadas__item">
              <div className="modal-guardadas__cabecera">
                <div>
                  <p className="modal-guardadas__nombre">{farmacia.nombre}</p>
                  <p className={`modal-guardadas__hoy${deTurnoHoy ? ' modal-guardadas__hoy--activo' : ''}`}>{textoHoy}</p>
                  {proximoTurno && <p className="modal-guardadas__proximo">Próximo turno: {proximoTurno}</p>}
                </div>
                <button
                  type="button"
                  className="modal-guardadas__quitar"
                  onClick={() => onQuitar?.(farmacia.id)}
                  aria-label={`Sacar ${farmacia.nombre} de guardadas`}
                >
                  <Icono nombre="guardado" tamano={18} />
                </button>
              </div>

              <div className="modal-guardadas__acciones">
                {deTurnoHoy && rutaMapa && (
                  <Boton tamano="chico" ruta={rutaMapa(farmacia.id)}>
                    Ver en el mapa
                  </Boton>
                )}
                {farmacia.telefono && (
                  <Boton tamano="chico" variante="secundario" href={enlaceTelefono(farmacia.telefono)}>
                    Llamar
                  </Boton>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}
