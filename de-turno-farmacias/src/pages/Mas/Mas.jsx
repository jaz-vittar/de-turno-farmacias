import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Icono, Paginacion } from '../../components'
import { opcionesMas, rutaFarmaciaEnMapa, rutas } from '../../datos/navegacion.js'
import useAhora from '../../hooks/useAhora.js'
import useGuardadas from '../../hooks/useGuardadas.js'
import usePaginacion from '../../hooks/usePaginacion.js'
import useTurnos from '../../hooks/useTurnos.js'
import { pedirInstalacion } from '../../servicios/instalacion.js'
import { resumirGuardadas } from '../../utils/guardadas.js'
import './Mas.css'

const esIphone = () => /iPhone|iPad|iPod/i.test(navigator.userAgent)

/** Pestaña Más del celular: guardadas, ayuda, legal e ingreso de administradores. */
export default function Mas() {
  const ahora = useAhora()
  const { guardadas } = useGuardadas()
  const { datos } = useTurnos()
  const items = resumirGuardadas(datos, guardadas, ahora)
  const paginacion = usePaginacion(items, 5)
  const [aviso, setAviso] = useState('')

  // El aviso oscuro se va solo
  useEffect(() => {
    if (!aviso) return
    const temporizador = setTimeout(() => setAviso(''), 6000)
    return () => clearTimeout(temporizador)
  }, [aviso])

  async function instalar() {
    const resultado = await pedirInstalacion()
    if (resultado === 'instalada') return setAviso('¡Listo! Ya tenés de turno en tu pantalla de inicio.')
    if (resultado === 'cancelada') return
    setAviso(
      esIphone()
        ? 'En tu iPhone: botón Compartir › “Agregar a inicio”.'
        : 'En tu celular: menú del navegador › “Agregar a pantalla de inicio”.',
    )
  }

  return (
    <div className="mas">
      <title>Más · de turno</title>
      <h1 className="mas__titulo">Más</h1>

      <section className="mas__seccion" aria-labelledby="titulo-guardadas">
        <h2 id="titulo-guardadas" className="etiqueta mas__etiqueta">
          Tus farmacias guardadas
        </h2>
        {items.length ? (
          <>
            <ul className="mas__lista">
              {paginacion.visibles.map(({ farmacia, deTurnoHoy, textoHoy, proximoTurno }) => (
                <li key={farmacia.id}>
                  <Link to={rutaFarmaciaEnMapa(farmacia.id, true)} className="mas__fila">
                    <span className="mas__guardada-icono" aria-hidden="true">
                      <Icono nombre="guardado" tamano={18} />
                    </span>
                    <span className="mas__fila-textos">
                      <span className="mas__fila-titulo">{farmacia.nombre}</span>
                      <span className={`mas__fila-detalle${deTurnoHoy ? ' mas__fila-detalle--activo' : ''}`}>
                        {textoHoy}
                        {!deTurnoHoy && proximoTurno && ` · próximo: ${proximoTurno}`}
                      </span>
                    </span>
                    <Icono nombre="chevronDerecha" tamano={18} className="mas__flecha" />
                  </Link>
                </li>
              ))}
            </ul>
            {paginacion.totalPaginas > 1 && (
              <Paginacion {...paginacion} onCambiar={paginacion.setPagina} nombre="guardadas" />
            )}
          </>
        ) : (
          <div className="mas__vacio">
            <span className="mas__vacio-icono" aria-hidden="true">
              <Icono nombre="guardado" tamano={20} />
            </span>
            <p>Tocá el corazón en una farmacia para guardarla. Acá vas a ver si está de turno hoy y cuándo le toca.</p>
          </div>
        )}
      </section>

      <nav aria-label="Ayuda e información">
        <ul className="mas__lista">
          {opcionesMas.map((opcion) => (
            <li key={opcion.ruta}>
              <Link to={opcion.ruta} className="mas__fila">
                <Icono nombre={opcion.icono} tamano={22} className="mas__icono" />
                <span className="mas__fila-titulo">{opcion.texto}</span>
                <Icono nombre="chevronDerecha" tamano={18} className="mas__flecha" />
              </Link>
            </li>
          ))}
          <li>
            <button type="button" className="mas__fila" onClick={instalar}>
              <Icono nombre="descargar" tamano={22} className="mas__icono" />
              <span className="mas__fila-titulo">Instalar en el celular</span>
              <Icono nombre="chevronDerecha" tamano={18} className="mas__flecha" />
            </button>
          </li>
        </ul>
      </nav>

      <Link to={rutas.admin} className="mas__admin">
        <Icono nombre="apps" tamano={20} />
        Ingreso para administradores
      </Link>

      <p className="mas__firma">Hecho en Tucumán, para Tucumán.</p>

      <div className="mas__aviso-contenedor" aria-live="polite">
        {aviso && (
          <p className="mas__aviso" role="status">
            {aviso}
          </p>
        )}
      </div>
    </div>
  )
}
