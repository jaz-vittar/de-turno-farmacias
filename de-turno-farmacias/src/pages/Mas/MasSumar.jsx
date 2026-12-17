import { useNavigate } from 'react-router'
import { FormularioSumarFarmacia } from '../../components'
import { rutas } from '../../datos/navegacion.js'
import PaginaMas from './PaginaMas.jsx'

const pasos = ['Verificamos tus datos y horarios', 'Te damos acceso a un panel simple', 'Respondés consultas con un toque']

/** Más › Sumá tu farmacia. */
export default function MasSumar() {
  const navegar = useNavigate()

  return (
    <PaginaMas
      titulo={
        <>
          Sumá tu <em>farmacia</em>
        </>
      }
      tituloPestana="Sumá tu farmacia"
      descripcion="Gratis durante la prueba piloto. Recibí clientes que ya saben que tenés lo que buscan."
    >
      <ol className="mas__pasos">
        {pasos.map((paso, indice) => (
          <li key={paso} className="mas__paso">
            <span className="mas__paso-numero" aria-hidden="true">
              {indice + 1}
            </span>
            {paso}
          </li>
        ))}
      </ol>
      <FormularioSumarFarmacia onListo={() => navegar(rutas.mas)} />
    </PaginaMas>
  )
}
