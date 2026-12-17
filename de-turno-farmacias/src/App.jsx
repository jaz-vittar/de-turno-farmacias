import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { rutas } from './datos/navegacion.js'
import Hoy from './pages/Hoy/Hoy.jsx'
import NoEncontrada from './pages/NoEncontrada/NoEncontrada.jsx'
import Plantilla from './pages/Plantilla/Plantilla.jsx'

// El inicio va en la primera descarga; el resto de las páginas (y todo el panel) se bajan al abrirlas
const Calendario = lazy(() => import('./pages/Calendario/Calendario.jsx'))
const Consultar = lazy(() => import('./pages/Consultar/Consultar.jsx'))
const ElegirZona = lazy(() => import('./pages/ElegirZona/ElegirZona.jsx'))
const Mapa = lazy(() => import('./pages/Mapa/Mapa.jsx'))
const Mas = lazy(() => import('./pages/Mas/Mas.jsx'))
const MasContacto = lazy(() => import('./pages/Mas/MasContacto.jsx'))
const MasLegal = lazy(() => import('./pages/Mas/MasLegal.jsx'))
const MasSobre = lazy(() => import('./pages/Mas/MasSobre.jsx'))
const MasSumar = lazy(() => import('./pages/Mas/MasSumar.jsx'))
const IngresoAdmin = lazy(() => import('./pages/IngresoAdmin/IngresoAdmin.jsx'))
const RecuperarAcceso = lazy(() => import('./pages/IngresoAdmin/RecuperarAcceso.jsx'))
const NuevaContrasena = lazy(() => import('./pages/IngresoAdmin/NuevaContrasena.jsx'))
const PanelAdmin =lazy(() => import('./pages/Admin/PanelAdmin.jsx'))
const TurnosAdmin = lazy(() => import('./pages/Admin/TurnosAdmin.jsx'))
const FarmaciasAdmin = lazy(() => import('./pages/Admin/FarmaciasAdmin.jsx'))
const ImportarPdf = lazy(() => import('./pages/Admin/ImportarPdf.jsx'))
const PerfilAdmin = lazy(() => import('./pages/Admin/PerfilAdmin.jsx'))

function App() {
  return (
    <BrowserRouter>
      {/* Mientras baja el ingreso o el panel no se muestra nada (es un instante) */}
      <Suspense fallback={null}>
        <Routes>
          {/* Sin encabezado ni pie del sitio */}
          <Route path={rutas.admin} element={<IngresoAdmin />} />
          <Route path={rutas.recuperarAcceso} element={<RecuperarAcceso />} />
          <Route path={rutas.nuevaContrasena} element={<NuevaContrasena />} />

          {/* Panel de administración: barra lateral propia y solo con sesión iniciada */}
          <Route element={<PanelAdmin />}>
            <Route path={rutas.adminTurnos} element={<TurnosAdmin />} />
            <Route path={rutas.adminFarmacias} element={<FarmaciasAdmin />} />
            <Route path={rutas.adminImportar} element={<ImportarPdf />} />
            <Route path={rutas.adminPerfil} element={<PerfilAdmin />} />
          </Route>

          <Route element={<Plantilla />}>
            <Route path={rutas.hoy} element={<Hoy />} />
            {/* Pestañas de la barra de abajo en el celular (también andan en computadora) */}
            <Route path={rutas.paginaMapa} element={<Mapa />} />
            <Route path={rutas.paginaCalendario} element={<Calendario />} />
            <Route path={rutas.consultar} element={<Consultar />} />
            <Route path={rutas.mas} element={<Mas />} />
            <Route path={rutas.masContacto} element={<MasContacto />} />
            <Route path={rutas.masSumar} element={<MasSumar />} />
            <Route path={rutas.masSobre} element={<MasSobre />} />
            <Route path={rutas.masLegal} element={<MasLegal />} />
            <Route path={rutas.elegirZona} element={<ElegirZona />} />
            <Route path="*" element={<NoEncontrada />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App
