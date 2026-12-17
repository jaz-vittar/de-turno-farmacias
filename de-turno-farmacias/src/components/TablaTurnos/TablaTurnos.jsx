import Boton from '../Boton/Boton.jsx'
import Insignia from '../Insignia/Insignia.jsx'
import { desdeISO, fechaCorta } from '../../utils/fechas.js'
import './TablaTurnos.css'

/**
 * turnos: [{ id, fecha: '2026-12-16', farmacia, direccion, zona, horario, nocturno }]
 *   nocturno: pinta el horario en naranja claro (turno solo de noche) en vez de verde
 * mostrarFecha: agrega la columna Fecha (vista de administración)
 * onEditar: si viene, agrega el botón "Editar" en cada fila
 * En celular las filas se muestran como tarjetas.
 */
export default function TablaTurnos({
  turnos,
  mostrarFecha = false,
  onEditar,
  textoVacio = 'No hay turnos cargados para este día.',
  className = '',
}) {
  if (!turnos.length) {
    return <p className="tabla-turnos__vacio">{textoVacio}</p>
  }

  return (
    <div className={`tabla-turnos ${className}`.trim()}>
      <table>
        <thead>
          <tr>
            {mostrarFecha && <th scope="col">Fecha</th>}
            <th scope="col">Farmacia</th>
            <th scope="col">Dirección</th>
            <th scope="col">Zona</th>
            <th scope="col">Horario</th>
            {onEditar && (
              <th scope="col">
                <span className="tabla-turnos__oculto">Acciones</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {turnos.map((turno) => (
            <tr key={turno.id}>
              {mostrarFecha && (
                <td data-etiqueta="Fecha" className="tabla-turnos__fecha">
                  {fechaCorta(desdeISO(turno.fecha))}
                </td>
              )}
              <td data-etiqueta="Farmacia" className="tabla-turnos__farmacia">
                {turno.farmacia}
              </td>
              <td data-etiqueta="Dirección">{turno.direccion}</td>
              <td data-etiqueta="Zona">
                <Insignia variante="zona">{turno.zona}</Insignia>
              </td>
              <td data-etiqueta="Horario">
                <Insignia variante={turno.nocturno ? 'noche' : 'horario'}>{turno.horario}</Insignia>
              </td>
              {onEditar && (
                <td className="tabla-turnos__acciones">
                  <Boton variante="fantasma" tamano="chico" onClick={() => onEditar(turno)}>
                    Editar<span className="tabla-turnos__oculto"> turno de {turno.farmacia}</span>
                  </Boton>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
