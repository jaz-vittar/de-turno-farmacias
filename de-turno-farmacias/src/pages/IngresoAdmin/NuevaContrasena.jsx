import { useState } from 'react'
import { flushSync } from 'react-dom'
import { Link, useSearchParams } from 'react-router'
import { Aviso, Boton, Campo } from '../../components'
import { rutas } from '../../datos/navegacion.js'
import { restablecerContrasena } from '../../servicios/auth.js'
import MarcoAdmin from './MarcoAdmin.jsx'

function validar({ nueva, repetida }) {
  const errores = {}
  if (!nueva) errores.nueva = 'Escribí la contraseña nueva.'
  else if (nueva.length < 8) errores.nueva = 'Tiene que tener al menos 8 caracteres.'
  if (!errores.nueva && repetida !== nueva) errores.repetida = 'No coincide con la que escribiste arriba.'
  return errores
}

/**
 * "Crear contraseña nueva": a esta página lleva el link del email, tanto al recuperar el acceso
 * como al aceptar una invitación al equipo (?invitacion=1). El token viene en la dirección.
 */
export default function NuevaContrasena() {
  const [parametros] = useSearchParams()
  const token = parametros.get('token') ?? ''
  const esInvitacion = parametros.get('invitacion') === '1'

  const [valores, setValores] = useState({ nueva: '', repetida: '' })
  const [mostrar, setMostrar] = useState(false)
  const [errores, setErrores] = useState({})
  // editando | enviando | listo | token-vencido | token-invalido | red
  const [estado, setEstado] = useState(token ? 'editando' : 'token-invalido')

  function cambiar(campo, valor) {
    setValores((anteriores) => ({ ...anteriores, [campo]: valor }))
  }

  async function guardar(evento) {
    evento.preventDefault()
    const nuevosErrores = validar(valores)
    // Se dibujan los errores ya, para poder llevar el cursor al primero
    flushSync(() => setErrores(nuevosErrores))
    if (Object.keys(nuevosErrores).length) {
      evento.currentTarget.querySelector('[aria-invalid="true"]')?.focus()
      return
    }

    setEstado('enviando')
    try {
      const respuesta = await restablecerContrasena({ token, nueva: valores.nueva })
      setEstado(respuesta.ok ? 'listo' : respuesta.motivo)
    } catch {
      setEstado('red')
    }
  }

  const titulo = esInvitacion ? 'Creá tu contraseña' : 'Contraseña nueva'
  const subtitulo = esInvitacion
    ? 'Te sumaron al equipo de De Turno. Elegí una contraseña para entrar al panel.'
    : 'Elegí una contraseña nueva para entrar al panel.'

  const marco = (contenido) => (
    <MarcoAdmin titulo={titulo} subtitulo={subtitulo} tituloPestana={titulo}>
      {/* El token va en la dirección: que no se mande a otros sitios al tocar un link */}
      <meta name="referrer" content="no-referrer" />
      {contenido}
    </MarcoAdmin>
  )

  if (estado === 'listo') {
    return marco(
      <div className="ingreso-admin__formulario">
        <Aviso tipo="exito" titulo="¡Listo!">
          Ya podés ingresar con tu email y la contraseña nueva.
        </Aviso>
        <Boton ruta={rutas.admin} bloque>
          Ingresar
        </Boton>
      </div>,
    )
  }

  if (estado === 'token-vencido' || estado === 'token-invalido') {
    return marco(
      <div className="ingreso-admin__formulario">
        <Aviso tipo="atencion" titulo={estado === 'token-vencido' ? 'El link venció' : 'El link no funciona'}>
          {estado === 'token-vencido'
            ? 'Los links duran 30 minutos y se pueden usar una sola vez. Pedí uno nuevo y usalo apenas te llegue.'
            : 'Puede que esté incompleto o que ya lo hayas usado. Pedí uno nuevo o, si es una invitación, pedile a quien te invitó que te la mande de nuevo.'}
        </Aviso>
        <Boton ruta={rutas.recuperarAcceso} bloque>
          Pedir un link nuevo
        </Boton>
        <Link to={rutas.admin} className="ingreso-admin__enlace ingreso-admin__enlace--centrado">
          Volver a ingresar
        </Link>
      </div>,
    )
  }

  const botonMostrar = (
    <button
      type="button"
      className="ingreso-admin__mostrar"
      aria-pressed={mostrar}
      aria-label={mostrar ? 'Ocultar contraseñas' : 'Mostrar contraseñas'}
      onClick={() => setMostrar((v) => !v)}
    >
      {mostrar ? 'Ocultar' : 'Mostrar'}
    </button>
  )

  return marco(
    <form className="ingreso-admin__formulario" onSubmit={guardar} noValidate>
      <Campo
        etiqueta="Contraseña nueva"
        type={mostrar ? 'text' : 'password'}
        autoComplete="new-password"
        placeholder="Mínimo 8 caracteres"
        value={valores.nueva}
        onChange={(e) => cambiar('nueva', e.target.value)}
        error={errores.nueva}
        ayuda="Usá al menos 8 caracteres. Mejor si mezclás letras y números."
        adorno={botonMostrar}
      />
      <Campo
        etiqueta="Repetila"
        type={mostrar ? 'text' : 'password'}
        autoComplete="new-password"
        value={valores.repetida}
        onChange={(e) => cambiar('repetida', e.target.value)}
        error={errores.repetida}
      />

      {estado === 'red' && (
        <Aviso tipo="error">No pudimos guardar la contraseña. Revisá tu conexión e intentá de nuevo.</Aviso>
      )}

      <Boton type="submit" bloque disabled={estado === 'enviando'}>
        {estado === 'enviando' ? 'Guardando…' : 'Guardar contraseña'}
      </Boton>
      <Link to={rutas.admin} className="ingreso-admin__enlace ingreso-admin__enlace--centrado">
        Volver a ingresar
      </Link>
    </form>,
  )
}
