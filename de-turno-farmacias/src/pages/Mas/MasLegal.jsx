import PaginaMas from './PaginaMas.jsx'

const bloques = [
  {
    titulo: 'Solo informamos',
    texto:
      'De Turno muestra qué farmacias están de turno y, en la prueba piloto, si tienen un producto. No vende, no recomienda ni indica tratamientos o dosis. Ante cualquier duda, consultá a tu médico o farmacéutico.',
  },
  {
    titulo: 'Tus datos',
    texto:
      'Guardamos lo mínimo: no pedimos nombre ni DNI para consultar. Tratamos los datos según la Ley 25.326 de Protección de Datos Personales.',
  },
  {
    titulo: 'De dónde salen los turnos',
    texto:
      'Del cronograma que se publica oficialmente en la provincia. Pueden existir cambios de último momento: si es urgente, llamá antes de ir.',
  },
]

/** Más › Aviso legal y privacidad. */
export default function MasLegal() {
  return (
    <PaginaMas
      titulo={
        <>
          Aviso legal y <em>privacidad</em>
        </>
      }
      tituloPestana="Aviso legal y privacidad"
    >
      {bloques.map((bloque) => (
        <section key={bloque.titulo} className="mas__bloque">
          <h2 className="mas__bloque-titulo">{bloque.titulo}</h2>
          <p className="mas__bloque-texto">{bloque.texto}</p>
        </section>
      ))}
    </PaginaMas>
  )
}
