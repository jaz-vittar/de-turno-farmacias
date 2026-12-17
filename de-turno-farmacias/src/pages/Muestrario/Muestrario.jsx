// Muestrario TEMPORAL de componentes: se borra cuando estén las páginas reales.
import { useState } from 'react'
import {
  Aviso,
  AvisoFlotante,
  AvisoPanel,
  BannerConsulta,
  BarraConexion,
  Boton,
  Campo,
  ChipsFiltro,
  Cifra404,
  EstadoVacio,
  Insignia,
  Interruptor,
  Logo,
  NavInferior,
  SelectorDias,
  TablaTurnos,
  TarjetaDato,
  TarjetaFarmacia,
  Titular,
} from '../../components'
import { itemsNavInferior, rutas } from '../../datos/navegacion.js'
import { zonas } from '../../datos/zonas.js'
import './Muestrario.css'

// Datos de ejemplo (inventados)
const zonasConTodas = [{ valor: 'todas', etiqueta: 'Todas' }, ...zonas]

const farmacias = [
  {
    id: 1,
    nombre: 'Farmacia Plaza',
    direccion: '24 de Septiembre 650',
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
    direccion: 'Av. Soldati 380',
    zona: 'Capital',
    telefono: '381 400-0001',
    horario: 'Abre a las 20:00',
    lat: -26.8255,
    lng: -65.2235,
  },
  { id: 3, nombre: 'Farmacia Norte', direccion: 'Av. Sarmiento 1020', zona: 'Capital' },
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
  { id: 1, fecha: '2026-12-16', farmacia: 'Farmacia Plaza', direccion: '24 de Septiembre 650', zona: 'Capital', horario: '08:00 a 08:00' },
  { id: 2, fecha: '2026-12-16', farmacia: 'Farmacia del Parque', direccion: 'Av. Soldati 380', zona: 'Capital', horario: '20:00 a 08:00' },
  { id: 3, fecha: '2026-12-17', farmacia: 'Farmacia Norte', direccion: 'Av. Aconquija 1500', zona: 'Yerba Buena', horario: '08:00 a 08:00' },
]

const avisosIniciales = [
  { id: 1, tipo: 'exito', texto: 'Listo: guardamos Farmacia Plaza en tus favoritas.' },
  { id: 2, tipo: 'error', texto: 'No pudimos enviar tu consulta. Revisá tu conexión e intentá de nuevo.' },
  { id: 3, tipo: 'info', texto: 'Viernes 25 es feriado: rigen turnos especiales de Navidad.' },
  { id: 4, tipo: 'atencion', texto: 'Los turnos de mañana todavía no están confirmados.' },
  { id: 5, tipo: 'neutro', texto: 'Estás viendo turnos guardados a las 16:40. Pueden haber cambiado.' },
]

function Bloque({ titulo, acciones, children, caja = false }) {
  return (
    <section className={`muestrario__bloque${caja ? ' muestrario__bloque--caja' : ''}`}>
      <div className="muestrario__cabecera">
        <p className="etiqueta">{titulo}</p>
        {acciones}
      </div>
      <div className="muestrario__contenido">{children}</div>
    </section>
  )
}

export default function Muestrario() {
  const [zona, setZona] = useState('todas')
  const [soloAbiertas, setSoloAbiertas] = useState(true)
  const [dia, setDia] = useState('2026-12-16')
  const [seleccionada, setSeleccionada] = useState(1)
  const [avisos, setAvisos] = useState(avisosIniciales)
  const [flotanteAbierto, setFlotanteAbierto] = useState(false)

  return (
    <div className="muestrario">
      <title>Muestrario · de turno</title>

      <Titular
        antetitulo="Miércoles 16 de diciembre"
        descripcion="Muestrario temporal de componentes. Probá /elegir-zona y cualquier ruta inexistente para ver el 404."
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
        <span className="muestrario__fondo-oscuro">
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
        <ChipsFiltro etiqueta="Zona" opciones={zonasConTodas} valor={zona} onCambiar={setZona} />
      </Bloque>

      <Bloque titulo="Tarjetas de farmacia">
        <div className="muestrario__grilla">
          <TarjetaFarmacia farmacia={farmacias[0]} distancia={0.42} />
          <TarjetaFarmacia farmacia={farmacias[1]} estado="abre" textoEstado="Abre 20:00" distancia={1.25} />
        </div>
        <div className="muestrario__lista">
          {farmacias.slice(0, 2).map((f) => (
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

      <Bloque titulo="Error 404">
        <div className="muestrario__ancho muestrario__centro">
          <Cifra404 tamano="grande" />
          <Boton ruta="/una-ruta-que-no-existe" variante="secundario">
            Ver la página 404
          </Boton>
        </div>
      </Bloque>

      <Bloque titulo="Estados vacíos">
        <div className="muestrario__grilla muestrario__grilla--3">
          <EstadoVacio
            tono="error"
            icono="sinConexion"
            titulo="Sin conexión"
            descripcion="Te mostramos los turnos guardados hoy a las 16:40. Llamar funciona igual."
          >
            <Boton tamano="chico">Reintentar</Boton>
            <Boton tamano="chico" variante="secundario">Ver guardados</Boton>
          </EstadoVacio>
          <EstadoVacio
            icono="sinUbicacion"
            titulo="No vemos tu ubicación"
            descripcion="Activala para ordenar por cercanía, o elegí tu zona y listo."
          >
            <ChipsFiltro envolver opciones={zonas} etiqueta="Zona" />
          </EstadoVacio>
          <EstadoVacio
            icono="luna"
            colorIcono="info"
            titulo="Ninguna abierta ahora"
            descripcion="En Tafí Viejo el turno noche empieza a las 20:00. La más cercana abierta está en Capital, a 9 km."
          >
            <Boton tamano="chico">Ver en Capital</Boton>
            <Boton tamano="chico" variante="secundario">Avisarme a las 20</Boton>
          </EstadoVacio>
          <EstadoVacio
            tono="error"
            icono="alerta"
            titulo="No pudimos cargar los turnos"
            descripcion="Hubo un problema de nuestro lado. No es tu conexión."
          >
            <Boton tamano="chico">Reintentar</Boton>
          </EstadoVacio>
          <EstadoVacio
            icono="reloj"
            colorIcono="info"
            titulo="Todavía nadie respondió"
            descripcion="Pasaron 15 minutos desde tu consulta. Si es urgente, llamá a la más cercana."
          >
            <Boton tamano="chico" icono="telefono">Llamar a Farmacia Plaza</Boton>
            <Boton tamano="chico" variante="secundario">Seguir esperando</Boton>
          </EstadoVacio>
          <EstadoVacio
            icono="xCirculo"
            colorIcono="tigre"
            titulo="Ninguna lo tiene"
            descripcion="Las 4 farmacias de turno en Capital respondieron que no tienen “salbutamol inhalador”."
          >
            <Boton tamano="chico">Probar otra zona</Boton>
            <Boton tamano="chico" variante="secundario">Avisarme si lo consiguen</Boton>
          </EstadoVacio>
          <EstadoVacio
            icono="guardado"
            titulo="Sin farmacias guardadas"
            descripcion="Tocá el corazón en la ficha de tu farmacia de siempre para tenerla a mano."
          >
            <Boton tamano="chico" ruta={rutas.hoy}>Ver turnos</Boton>
          </EstadoVacio>
          <EstadoVacio
            icono="calendario"
            colorIcono="info"
            titulo="Enero todavía no salió"
            descripcion="Cargamos el cronograma apenas se publica. Mientras, podés ver hasta el 31 de diciembre."
          >
            <Boton tamano="chico">Avisarme cuando salga</Boton>
          </EstadoVacio>
          <EstadoVacio
            icono="herramienta"
            titulo="Estamos actualizando"
            descripcion="Volvemos en unos minutos. Los turnos de hoy siguen disponibles sin conexión."
          >
            <Boton tamano="chico" variante="secundario">Ver turnos guardados</Boton>
          </EstadoVacio>
        </div>
      </Bloque>

      <Bloque titulo="Formularios" caja>
        <div className="muestrario__grilla muestrario__grilla--4">
          <Campo etiqueta="Normal" type="email" placeholder="nombre@correo.com" />
          <Campo etiqueta="Con error" type="email" defaultValue="maria@" error="Revisá el email: le falta el dominio." />
          <Campo etiqueta="Obligatorio vacío" error="Escribí qué medicamento buscás." />
          <Campo etiqueta="Correcto" type="tel" defaultValue="0381 555-0101" valido ayuda="Teléfono verificado." />
          <Campo etiqueta="Deshabilitado" disabled placeholder="Zona detectada" />
          <Campo etiqueta="Zona" como="select" ayuda="Define en qué cronograma aparece.">
            {zonas.map((z) => (
              <option key={z.valor}>{z.nombreCompleto}</option>
            ))}
          </Campo>
        </div>
      </Bloque>

      <Bloque
        titulo="Avisos"
        acciones={
          <div className="muestrario__botones">
            <Boton tamano="chico" variante="secundario" onClick={() => setAvisos(avisosIniciales)}>
              Mostrar todos
            </Boton>
            <Boton tamano="chico" onClick={() => setFlotanteAbierto(true)}>
              Mostrar un aviso flotante
            </Boton>
          </div>
        }
      >
        <div className="muestrario__ancho">
          {avisos.map((aviso) => (
            <Aviso
              key={aviso.id}
              tipo={aviso.tipo}
              onCerrar={() => setAvisos((actuales) => actuales.filter((a) => a.id !== aviso.id))}
            >
              {aviso.texto}
            </Aviso>
          ))}
        </div>
      </Bloque>

      <Bloque titulo="Panel de administración" caja>
        <div className="muestrario__grilla muestrario__grilla--3">
          <AvisoPanel titulo="No pudimos leer el PDF" accion={<Boton tamano="chico">Ir al panel</Boton>}>
            El archivo parece una foto escaneada. Probá con el PDF original o cargá los turnos a mano.
          </AvisoPanel>
          <AvisoPanel titulo="Turno duplicado">
            Farmacia Plaza ya tiene turno el miércoles 16/12. No se guardó de nuevo.
          </AvisoPanel>
          <AvisoPanel
            tono="error"
            titulo="Banda del Río Salí sin turno el 19/12"
            accion={<Boton tamano="chico" variante="secundario">Cargar turno</Boton>}
          >
            Ese día la zona no tiene ninguna farmacia cargada. La gente vería un estado vacío.
          </AvisoPanel>
        </div>
        <div className="muestrario__grilla">
          <TarjetaDato etiqueta="Turnos cargados este mes" valor="13" detalle="Faltan 4 días por cargar" />
          <TarjetaDato etiqueta="Farmacias activas" valor="17" />
        </div>
        <TablaTurnos turnos={turnos} mostrarFecha onEditar={(t) => alert(`Editar ${t.farmacia}`)} />
      </Bloque>

      <Bloque titulo="En el celular: sin conexión">
        <div className="muestrario__celu">
          <BarraConexion hora="16:40" />
          <div className="muestrario__celu-cuerpo">
            <Titular nivel={2}>
              Farmacias de turno <em>hoy</em>
            </Titular>
            <TarjetaFarmacia farmacia={farmacias[0]} estado={null} compacta nota="Llamar funciona sin internet" />
            <TarjetaFarmacia farmacia={farmacias[1]} estado={null} compacta nota="El mapa vuelve cuando haya señal" />
            <TarjetaFarmacia farmacia={farmacias[2]} estado={null} compacta atenuada />
          </div>
          <NavInferior items={itemsNavInferior} fija={false} />
        </div>
      </Bloque>

      <BannerConsulta zonas={zonas} onConsultar={(c) => alert(JSON.stringify(c))} />

      <AvisoFlotante abierto={flotanteAbierto} onCerrar={() => setFlotanteAbierto(false)}>
        Listo: guardamos Farmacia Plaza en tus favoritas.
      </AvisoFlotante>
    </div>
  )
}
