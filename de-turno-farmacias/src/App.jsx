import { BrowserRouter, Route, Routes } from 'react-router'
import { rutas } from './datos/navegacion.js'
import ElegirZona from './pages/ElegirZona/ElegirZona.jsx'
import Muestrario from './pages/Muestrario/Muestrario.jsx'
import NoEncontrada from './pages/NoEncontrada/NoEncontrada.jsx'
import Plantilla from './pages/Plantilla/Plantilla.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Plantilla />}>
          {/* TEMPORAL: el muestrario ocupa la portada hasta que exista la página de turnos de hoy */}
          <Route path={rutas.hoy} element={<Muestrario />} />
          <Route path={rutas.elegirZona} element={<ElegirZona />} />
          <Route path="*" element={<NoEncontrada />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
