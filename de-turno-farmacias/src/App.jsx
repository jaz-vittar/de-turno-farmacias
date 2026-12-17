// Muestrario TEMPORAL de componentes: se reemplaza cuando se armen las páginas.
import { useState } from 'react'
import {
  Aviso,
  BannerConsulta,
  Boton,
  Campo,
  ChipsFiltro,
  Encabezado,
  EstadoVacio,
  Insignia,
  Interruptor,
  Logo,
  NavInferior,
  PiePagina,
  SelectorDias,
  TablaTurnos,
  TarjetaDato,
  TarjetaFarmacia,
  Titular,
} from './components'
import './App.css'

// Datos de ejemplo (inventados)
const zonas = [
  { valor: 'todas', etiqueta: 'Todas' },
  { valor: 'capital', etiqueta: 'Capital' },
  { valor: 'yerba-buena', etiqueta: 'Yerba Buena' },
  { valor: 'tafi-viejo', etiqueta: 'Tafí Viejo' },
  { valor: 'banda', etiqueta: 'Banda del Río Salí' },
]

const farmacias = [
  {
    id: 1,
    nombre: 'Farmacia Plaza',
    direccion: '24 de Septiembre 500',
    zona: 'Capital',
    telefono: '381 400-0000',
    whatsapp: '5493814000000',
    horario: 'De turno hasta las 08:00',
    lat: -26.8303,
    lng: -65.2038,
  },
  {
    id: 2,
    nombre: 'Farmacia del Parque',
    direccion: 'Av. Mate de Luna 2000',
    zona: 'Capital',
    telefono: '381 400-0001',
    horario: 'Abre a las 20:00',
    lat: -26.8255,
    lng: -65.2235,
  },
]

const dias = [
  { fecha: '2026-12-16' },
  { fecha: '2026-12-17' },
  { fecha: '2026-12-18' },
  { fecha: '2026-12-19' },
  { fecha: '2026-12-20' },
  { fecha: '2026-12-21' },
  { fecha: '2026-12-25', nota: 'Feriado' },
]

const turnos = [
  { id: 1, fecha: '2026-12-16', farmacia: 'Farmacia Plaza', direccion: '24 de Septiembre 500', zona: 'Capital', horario: '08:00 a 08:00' },
  { id: 2, fecha: '2026-12-16', farmacia: 'Farmacia del Parque', direccion: 'Av. Mate de Luna 2000', zona: 'Capital', horario: '20:00 a 08:00' },
  { id: 3, fecha: '2026-12-17', farmacia: 'Farmacia Norte', direccion: 'Av. Aconquija 1500', zona: 'Yerba Buena', horario: '08:00 a 08:00' },
]

const navItems = [
  { id: 'hoy', etiqueta: 'Hoy', icono: 'inicio', href: '#' },
  { id: 'mapa', etiqueta: 'Mapa', icono: 'mapa', href: '#' },
  { id: 'calendario', etiqueta: 'Calendario', icono: 'calendario', href: '#' },
  { id: 'consultar', etiqueta: 'Consultar', icono: 'pastilla', href: '#' },
  { id: 'guardadas', etiqueta: 'Guardadas', icono: 'guardado', href: '#' },
]

function Bloque({ titulo, children }) {
  return (
    <section className="muestrario__bloque">
      <p className="etiqueta">{titulo}</p>
      <div className="muestrario__contenido">{children}</div>
    </section>
  )
}

function App() {
  const [zona, setZona] = useState('todas')
  const [soloAbiertas, setSoloAbiertas] = useState(true)
  const [dia, setDia] = useState('2026-12-16')
  const [seleccionada, setSeleccionada] = useState(1)
  const [avisoVisible, setAvisoVisible] = useState(true)

  return (
    <>
      <Encabezado
        enlaces={[
          { texto: 'Turnos de hoy', href: '#', activo: true },
          { texto: 'Mapa', href: '#' },
          { texto: 'Calendario', href: '#' },
          { texto: 'Consultar medicamento', href: '#' },
        ]}
        accion={{ texto: 'Sumá tu farmacia', href: '#' }}
      />

      <main className="muestrario">
        <Titular
          antetitulo="Miércoles 16 de diciembre"
          descripcion="Muestrario temporal de componentes."
          acciones={<Interruptor etiqueta="Solo abiertas ahora" marcado={soloAbiertas} onCambiar={setSoloAbiertas} />}
        >
          Farmacias de turno <em>hoy</em>
        </Titular>

        <Bloque titulo="Logo">
          <Logo />
          <Logo soloIsotipo tamano={48} />
          <Logo soloIsotipo tamano={48} variante="oscuro" />
          <Logo soloIsotipo tamano={48} variante="acento" />
          <Logo soloIsotipo tamano={48} variante="una-tinta" />
          <span className="muestrario__fondo-verde">
            <Logo sobreOscuro variante="oscuro" />
          </span>
        </Bloque>

        <Bloque titulo="Botones">
          <Boton icono="direccion">Cómo llegar</Boton>
          <Boton variante="secundario">Ver en el mapa</Boton>
          <Boton variante="lima">Consultar</Boton>
          <Boton variante="fantasma">Editar</Boton>
          <Boton tamano="chico" icono="subir">Importar PDF</Boton>
          <Boton variante="secundario" icono="telefono" soloIcono>
            Llamar
          </Boton>
          <Boton disabled>Deshabilitado</Boton>
        </Bloque>

        <Bloque titulo="Insignias">
          <Insignia variante="abierta">Abierta ahora</Insignia>
          <Insignia variante="abre">Abre 20:00</Insignia>
          <Insignia variante="cerrada">Cerrada</Insignia>
          <Insignia variante="zona">Yerba Buena</Insignia>
          <Insignia variante="horario">08:00 a 08:00</Insignia>
          <Insignia variante="nueva">Próximamente</Insignia>
        </Bloque>

        <Bloque titulo="Filtro por zona">
          <ChipsFiltro etiqueta="Zona" opciones={zonas} valor={zona} onCambiar={setZona} />
        </Bloque>

        <Bloque titulo="Tarjetas de farmacia">
          <div className="muestrario__grilla">
            <TarjetaFarmacia farmacia={farmacias[0]} distancia={0.42} />
            <TarjetaFarmacia farmacia={farmacias[1]} estado="abre" textoEstado="Abre 20:00" distancia={1.25} />
          </div>
          <div className="muestrario__lista">
            {farmacias.map((f) => (
              <TarjetaFarmacia
                key={f.id}
                farmacia={f}
                compacta
                estado={f.id === 1 ? 'abierta' : 'abre'}
                seleccionada={seleccionada === f.id}
                onSeleccionar={() => setSeleccionada(f.id)}
              />
            ))}
          </div>
        </Bloque>

        <Bloque titulo="Calendario de turnos">
          <div className="muestrario__ancho">
            <SelectorDias dias={dias} seleccionado={dia} onSeleccionar={setDia} hoy="2026-12-16" />
            <TablaTurnos turnos={turnos.filter((t) => t.fecha === dia)} />
          </div>
        </Bloque>

        <Bloque titulo="Administración">
          <div className="muestrario__ancho">
            <div className="muestrario__grilla">
              <TarjetaDato etiqueta="Turnos cargados este mes" valor="13" detalle="Faltan 4 días por cargar" />
              <TarjetaDato etiqueta="Farmacias activas" valor="17" />
            </div>
            <TablaTurnos turnos={turnos} mostrarFecha onEditar={(t) => alert(`Editar ${t.farmacia}`)} />
          </div>
        </Bloque>

        <Bloque titulo="Formulario">
          <div className="muestrario__grilla">
            <Campo etiqueta="Nombre" placeholder="Farmacia Plaza" />
            <Campo etiqueta="Domicilio" defaultValue="Santiago" error="No encontramos esa dirección en el mapa." />
            <Campo etiqueta="Zona" como="select" ayuda="Define en qué cronograma aparece.">
              {zonas.slice(1).map((z) => (
                <option key={z.valor}>{z.etiqueta}</option>
              ))}
            </Campo>
            <Campo etiqueta="Teléfono" type="tel" disabled defaultValue="381 400-0000" />
          </div>
        </Bloque>

        <Bloque titulo="Avisos">
          <div className="muestrario__ancho">
            {avisoVisible && (
              <Aviso tipo="exito" onCerrar={() => setAvisoVisible(false)}>
                Turno guardado. Ya aparece en el cronograma.
              </Aviso>
            )}
            <Aviso tipo="error" titulo="No pudimos leer el PDF">
              Revisá que sea el cronograma del Colegio y volvé a intentar.
            </Aviso>
            <Aviso tipo="info">Los turnos cambian a las 08:00.</Aviso>
            <Aviso tipo="atencion" accion={<Boton tamano="chico" variante="secundario">Cargar</Boton>}>
              Faltan cargar los turnos del 24 al 31 de diciembre.
            </Aviso>
          </div>
        </Bloque>

        <Bloque titulo="Estados vacíos">
          <div className="muestrario__grilla muestrario__grilla--3">
            <EstadoVacio
              tono="error"
              icono="sinConexion"
              titulo="Sin conexión"
              descripcion="Te mostramos los últimos turnos guardados en tu celular."
            >
              <Boton tamano="chico" icono="recargar">Reintentar</Boton>
            </EstadoVacio>
            <EstadoVacio
              icono="ubicacion"
              titulo={<>No vemos tu <em>ubicación</em></>}
              descripcion="Elegí tu zona para ver las farmacias de turno."
            >
              <ChipsFiltro opciones={zonas.slice(1, 4)} etiqueta="Zona" />
            </EstadoVacio>
            <EstadoVacio
              tono="info"
              icono="reloj"
              titulo="Ninguna abierta ahora"
              descripcion="La próxima abre a las 20:00 en Yerba Buena."
            >
              <Boton tamano="chico">Ver calendario</Boton>
            </EstadoVacio>
          </div>
        </Bloque>

        <BannerConsulta zonas={zonas.slice(1)} onConsultar={(c) => alert(JSON.stringify(c))} />

        <Bloque titulo="Navegación de celular">
          <div className="muestrario__celu">
            <NavInferior items={navItems} activo="hoy" fija={false} />
          </div>
        </Bloque>
      </main>

      <PiePagina
        columnas={[
          {
            titulo: 'Turnos',
            enlaces: [
              { texto: 'Turnos de hoy', href: '#hoy' },
              { texto: 'Calendario', href: '#calendario' },
              { texto: 'Mapa', href: '#mapa' },
            ],
          },
          {
            titulo: 'Farmacias',
            enlaces: [
              { texto: 'Sumá tu farmacia', href: '#sumar' },
              { texto: 'Contacto', href: '#contacto' },
            ],
          },
        ]}
      />
    </>
  )
}

export default App
