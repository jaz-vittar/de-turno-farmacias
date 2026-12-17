// Consulta de disponibilidad de un medicamento (prueba piloto, Etapa 2).
// SOLO PROTOTIPO: las respuestas son inventadas. Llegan de a una con un poco de demora para
// ver cómo se llena la barra. Con backend, la consulta se manda a la API y las respuestas
// llegan cuando cada farmacia contesta (TODO: POST /api/consultas y escuchar las respuestas).

/** Número estable a partir de un texto, para que la misma consulta dé siempre lo mismo. */
function numeroDe(texto) {
  let total = 0
  for (const letra of texto) total = (total * 31 + letra.charCodeAt(0)) % 1_000_003
  return total
}

/**
 * Envía la consulta a las farmacias y llama a onRespuesta({ farmaciaId, tiene }) por cada una.
 * Devuelve una función para cancelar (ej: si la persona sale de la página).
 */
export function enviarConsulta({ medicamento, farmaciaIds }, onRespuesta) {
  const temporizadores = farmaciaIds.map((farmaciaId, indice) => {
    const semilla = numeroDe(`${medicamento.toLowerCase()}|${farmaciaId}`)
    const demora = 900 + indice * 700 + (semilla % 900)
    return setTimeout(() => onRespuesta({ farmaciaId, tiene: semilla % 3 !== 0 }), demora)
  })
  return () => temporizadores.forEach(clearTimeout)
}
