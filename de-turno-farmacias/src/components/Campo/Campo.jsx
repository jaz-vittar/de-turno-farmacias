import { useId } from 'react'
import './Campo.css'

/**
 * Campo de formulario con etiqueta, ayuda y error.
 * como: input | select | textarea  (para select, las <option> van como children)
 * El resto de las props (value, onChange, placeholder, type...) pasan al control.
 */
export default function Campo({ etiqueta, ayuda, error, como = 'input', id, className = '', children, ...resto }) {
  const idAuto = useId()
  const idCampo = id ?? idAuto
  const idAyuda = `${idCampo}-ayuda`
  const textoAyuda = error || ayuda
  const Control = como

  return (
    <div className={['campo', error && 'campo--error', className].filter(Boolean).join(' ')}>
      <label htmlFor={idCampo} className="campo__etiqueta">
        {etiqueta}
      </label>

      <Control
        id={idCampo}
        className={`campo__control campo__control--${como}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={textoAyuda ? idAyuda : undefined}
        {...resto}
      >
        {como === 'select' ? children : undefined}
      </Control>

      {textoAyuda && (
        <p id={idAyuda} className="campo__ayuda">
          {textoAyuda}
        </p>
      )}
    </div>
  )
}
