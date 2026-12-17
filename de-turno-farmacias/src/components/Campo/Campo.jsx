import { useId } from 'react'
import './Campo.css'

/**
 * Campo de formulario con etiqueta, ayuda y error.
 * como: input | select | textarea  (para select, las <option> van como children)
 * error: texto del error (pinta el campo en rojo)  ·  valido: borde verde (ej: "Teléfono verificado.")
 * etiquetaOculta: la etiqueta no se ve pero la leen los lectores de pantalla
 * adorno: nodo dentro del campo, a la derecha (ej: botón "Mostrar" de la contraseña)
 * El resto de las props (value, onChange, placeholder, type...) pasan al control.
 */
export default function Campo({
  etiqueta,
  etiquetaOculta = false,
  adorno,
  ayuda,
  error,
  valido = false,
  como = 'input',
  id,
  className = '',
  children,
  ...resto
}) {
  const idAuto = useId()
  const idCampo = id ?? idAuto
  const idAyuda = `${idCampo}-ayuda`
  const textoAyuda = error || ayuda
  const Control = como

  const control = (
    <Control
      id={idCampo}
      className={`campo__control campo__control--${como}`}
      aria-invalid={error ? true : undefined}
      aria-describedby={textoAyuda ? idAyuda : undefined}
      {...resto}
    >
      {como === 'select' ? children : undefined}
    </Control>
  )

  return (
    <div className={['campo', error && 'campo--error', valido && !error && 'campo--valido', className].filter(Boolean).join(' ')}>
      <label htmlFor={idCampo} className={`campo__etiqueta${etiquetaOculta ? ' campo__etiqueta--oculta' : ''}`}>
        {etiqueta}
      </label>

      {adorno ? (
        <div className="campo__envoltura">
          {control}
          <div className="campo__adorno">{adorno}</div>
        </div>
      ) : (
        control
      )}

      {textoAyuda && (
        <p id={idAyuda} className="campo__ayuda">
          {textoAyuda}
        </p>
      )}
    </div>
  )
}
