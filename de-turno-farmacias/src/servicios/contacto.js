// Mensajes de contacto. TODO: enviar al backend cuando exista.
// No guardar más de lo necesario (Ley 25.326): el email es opcional y solo sirve para responder.

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms))

/** { motivo: 'dato' | 'consulta' | 'farmacia' | 'otro', mensaje, email: string | null } */
export async function enviarMensajeContacto({ motivo, mensaje, email }) {
  await esperar(400)
  return { ok: true, motivo, mensaje, email }
}
