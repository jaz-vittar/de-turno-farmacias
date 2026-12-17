import { BrowserRouter, Route, Routes } from 'react-router'
import { rutas } from './datos/navegacion.js'
import ElegirZona from './pages/ElegirZona/ElegirZona.jsx'
import Hoy from './pages/Hoy/Hoy.jsx'
import Muestrario from './pages/Muestrario/Muestrario.jsx'
import NoEncontrada from './pages/NoEncontrada/NoEncontrada.jsx'
import Plantilla from './pages/Plantilla/Plantilla.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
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
