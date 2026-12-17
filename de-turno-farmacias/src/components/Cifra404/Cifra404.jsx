import Logo from '../Logo/Logo.jsx'
import './Cifra404.css'

/**
 * El "4 ✚ 4" del error 404: un 4 en línea, el isotipo en naranja y un 4 lleno.
 * tamano: grande (computadora) | chico (celular). Por defecto se adapta al ancho.
 */
export default function Cifra404({ tamano, className = '' }) {
  const clases = ['cifra-404', tamano && `cifra-404--${tamano}`, className].filter(Boolean).join(' ')

  return (
    <div className={clases} role="img" aria-label="Error 404">
      <span className="cifra-404__digito cifra-404__digito--linea" aria-hidden="true">
        4
      </span>
      <span className="cifra-404__isotipo" aria-hidden="true">
        <Logo soloIsotipo variante="acento" />
      </span>
      <span className="cifra-404__digito" aria-hidden="true">
        4
      </span>
    </div>
  )
}
