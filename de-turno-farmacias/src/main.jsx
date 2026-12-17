import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/generales.css'
import './servicios/instalacion.js' // escucha desde el inicio el aviso de "se puede instalar"
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
