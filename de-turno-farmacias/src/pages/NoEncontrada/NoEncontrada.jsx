import { useId } from 'react'
import { Boton, Cifra404 } from '../../components'
import { rutas } from '../../datos/navegacion.js'
import './NoEncontrada.css'

/** Página 404: cualquier ruta que no existe. */
export default function NoEncontrada() {
  const idTitulo = useId()

  return (
    <section className="no-encontrada" aria-labelledby={idTitulo}>
      <title>Página no encontrada · de turno</title>
      <div className="no-encontrada__tarjeta">
        <Cifra404 />
        <h1 id={idTitulo} className="no-encontrada__titulo">
          Esta página no está <em>de turno</em>
        </h1>
        <p className="no-encontrada__texto">El link no existe o esa farmacia ya no figura en el cronograma.</p>
        <div className="no-encontrada__acciones">
          <Boton ruta={rutas.hoy}>Ver turnos de hoy</Boton>
        </div>
      </div>
    </section>
  )
}
