import { useId, useState } from 'react'
import { useNavigate } from 'react-router'
import { Boton, Icono } from '../../components'
import { rutas } from '../../datos/navegacion.js'
import { CLAVE_ZONA, zonas } from '../../datos/zonas.js'
import './ElegirZona.css'

function guardarZona(valor) {
  try {
    localStorage.setItem(CLAVE_ZONA, valor)
  } catch {
    // Navegación privada o almacenamiento lleno: seguimos igual, solo no se recuerda
  }
}

/**
 * "¿Desde dónde buscás?": cuando no hay permiso de ubicación, la persona elige su zona.
 * Las dos zonas principales van a la vista; el resto aparece con "Otra zona".
 */
export default function ElegirZona() {
  const idTitulo = useId()
  const navegar = useNavigate()
  const [verTodas, setVerTodas] = useState(false)
  const [principal, segunda, ...resto] = zonas

  function elegir(valor) {
    guardarZona(valor)
    navegar(`${rutas.hoy}?zona=${valor}`)
  }

  return (
    <section className="elegir-zona" aria-labelledby={idTitulo}>
      <title>Elegí tu zona · de turno</title>
      <span className="elegir-zona__icono" aria-hidden="true">
        <Icono nombre="sinUbicacion" tamano={24} />
      </span>
      <h1 id={idTitulo} className="elegir-zona__titulo">
        ¿Desde dónde buscás?
      </h1>
      <p className="elegir-zona__texto">No tenemos permiso para ver tu ubicación. Elegí tu zona:</p>

      <div className="elegir-zona__opciones">
        <Boton bloque onClick={() => elegir(principal.valor)}>
          {principal.nombreCompleto}
        </Boton>
        <Boton bloque variante="secundario" onClick={() => elegir(segunda.valor)}>
          {segunda.nombreCompleto}
        </Boton>
        {verTodas ? (
          resto.map((zona, indice) => (
            <Boton
              key={zona.valor}
              bloque
              variante="secundario"
              onClick={() => elegir(zona.valor)}
              // Al desplegar, el foco pasa a la primera zona nueva (el botón "Otra zona" desaparece)
              autoFocus={indice === 0}
            >
              {zona.nombreCompleto}
            </Boton>
          ))
        ) : (
          <Boton bloque variante="secundario" aria-expanded={false} onClick={() => setVerTodas(true)}>
            Otra zona
          </Boton>
        )}
      </div>
    </section>
  )
}
