import { Boton } from '../../components'
import { rutas } from '../../datos/navegacion.js'
import PaginaMas from './PaginaMas.jsx'

const etapas = [
  { titulo: 'Turnos, mapa y calendario', estado: 'Disponible ahora', tono: 'lista' },
  { titulo: 'Consulta de disponibilidad', estado: 'En prueba con farmacias que se suman', tono: 'prueba' },
  { titulo: 'Obras sociales y avisos', estado: 'Próximamente', tono: 'proxima' },
]

/** Más › Sobre De Turno. */
export default function MasSobre() {
  return (
    <PaginaMas
      titulo={
        <>
          Sobre <em>De Turno</em>
        </>
      }
      tituloPestana="Sobre De Turno"
      descripcion="Hoy los turnos están repartidos entre PDFs, diarios y redes. A la noche o un feriado, terminás llamando farmacia por farmacia. De Turno junta todo en un solo lugar, pensado para el celular y para cuando hay apuro."
    >
      <ol className="mas__etapas">
        {etapas.map((etapa, indice) => (
          <li key={etapa.titulo} className="mas__etapa">
            <span className={`mas__etapa-numero mas__etapa-numero--${etapa.tono}`} aria-hidden="true">
              {indice + 1}
            </span>
            <span className="mas__fila-textos">
              <span className="mas__fila-titulo">{etapa.titulo}</span>
              <span className="mas__fila-detalle">{etapa.estado}</span>
            </span>
          </li>
        ))}
      </ol>
      <Boton variante="secundario" bloque ruta={rutas.masContacto} className="mas__boton-claro">
        ¿Querés colaborar? Escribinos
      </Boton>
    </PaginaMas>
  )
}
