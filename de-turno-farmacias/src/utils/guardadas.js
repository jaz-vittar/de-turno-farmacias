import { aISO, desdeISO, fechaCorta } from './fechas.js'
import { estadoTurno, turnosVigentes } from './turnos.js'

const textosHoy = {
  abierta: 'De turno hoy · abierta ahora',
  abre: null, // se arma con la hora
  cerrada: null,
}

/**
 * Resumen de cada farmacia guardada para la ventana "Tus guardadas".
 * Devuelve [{ farmacia, deTurnoHoy, textoHoy, proximoTurno }] en el orden en que se guardaron.
 */
export function resumirGuardadas(datos, ids, ahora) {
  if (!datos) return []
  const hoy = aISO(ahora)
  const vigentes = turnosVigentes(datos.turnos, ahora)

  return ids
    .map((id) => datos.farmacias.find((f) => f.id === id))
    .filter(Boolean)
    .map((farmacia) => {
      const turnoHoy = vigentes
        .filter((t) => t.farmaciaId === farmacia.id)
        .map((t) => ({ turno: t, ...estadoTurno(t, ahora) }))
        .sort((a, b) => (a.estado === 'abierta' ? -1 : b.estado === 'abierta' ? 1 : 0))[0]

      const proximo = datos.turnos
        .filter((t) => t.farmaciaId === farmacia.id && t.fecha > hoy)
        .sort((a, b) => a.fecha.localeCompare(b.fecha))[0]

      let textoHoy = 'Hoy no está de turno'
      if (turnoHoy) {
        textoHoy = textosHoy[turnoHoy.estado] ?? `De turno hoy · ${turnoHoy.texto.toLowerCase()}`
      }

      return {
        farmacia,
        deTurnoHoy: Boolean(turnoHoy && turnoHoy.estado !== 'cerrada'),
        textoHoy,
        proximoTurno: proximo ? fechaCorta(desdeISO(proximo.fecha)) : null,
      }
    })
}
