import { BrowserRouter, Route, Routes } from 'react-router'
import { rutas } from './datos/navegacion.js'
import ElegirZona from './pages/ElegirZona/ElegirZona.jsx'
import Hoy from './pages/Hoy/Hoy.jsx'
import IngresoAdmin from './pages/IngresoAdmin/IngresoAdmin.jsx'
import RecuperarAcceso from './pages/IngresoAdmin/RecuperarAcceso.jsx'
import Muestrario from './pages/Muestrario/Muestrario.jsx'
import NoEncontrada from './pages/NoEncontrada/NoEncontrada.jsx'
import Plantilla from './pages/Plantilla/Plantilla.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Sin encabezado ni pie del sitio */}
        <Route path={rutas.admin} element={<IngresoAdmin />} />
        <Route path={rutas.recuperarAcceso} element={<RecuperarAcceso />} />

        <Route element={<Plantilla />}>
          <Route path={rutas.hoy} element={<Hoy />} />
          <Route path={rutas.elegirZona} element={<ElegirZona />} />
          {/* TEMPORAL: catálogo de componentes mientras se arman las páginas */}
          <Route path={rutas.muestrario} element={<Muestrario />} />
          <Route path="*" element={<NoEncontrada />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
