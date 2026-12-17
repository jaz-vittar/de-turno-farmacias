import { useNavigate } from 'react-router'
import { FormularioContacto } from '../../components'
import { rutas } from '../../datos/navegacion.js'
import PaginaMas from './PaginaMas.jsx'

/** Más › Contacto ("Escribinos"). */
export default function MasContacto() {
  const navegar = useNavigate()

  return (
    <PaginaMas
      titulo="Escribinos"
      tituloPestana="Contacto"
      descripcion="Un dato que no coincide, una idea o una duda: te leemos y respondemos en 48 h hábiles."
    >
      <FormularioContacto motivoInicial="sugerencia" onListo={() => navegar(rutas.mas)} />
    </PaginaMas>
  )
}
