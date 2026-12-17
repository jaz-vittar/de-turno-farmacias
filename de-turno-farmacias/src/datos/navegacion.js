/** Rutas de la app. Las que todavía no tienen página caen en el 404. */
export const rutas = {
  hoy: '/',
  mapa: '/mapa',
  calendario: '/calendario',
  consultar: '/consultar',
  guardadas: '/guardadas',
  sumarFarmacia: '/sumar-farmacia',
  elegirZona: '/elegir-zona',
}

export const enlacesEncabezado = [
  { texto: 'Turnos de hoy', ruta: rutas.hoy },
  { texto: 'Mapa', ruta: rutas.mapa },
  { texto: 'Calendario', ruta: rutas.calendario },
  { texto: 'Consultar medicamento', ruta: rutas.consultar },
]

export const accionEncabezado = { texto: 'Sumá tu farmacia', ruta: rutas.sumarFarmacia }

export const itemsNavInferior = [
  { etiqueta: 'Hoy', icono: 'inicio', ruta: rutas.hoy },
  { etiqueta: 'Mapa', icono: 'mapa', ruta: rutas.mapa },
  { etiqueta: 'Calendario', icono: 'calendario', ruta: rutas.calendario },
  { etiqueta: 'Consultar', icono: 'pastilla', ruta: rutas.consultar },
  { etiqueta: 'Guardadas', icono: 'guardado', ruta: rutas.guardadas },
]

export const columnasPie = [
  {
    titulo: 'Turnos',
    enlaces: [
      { texto: 'Turnos de hoy', ruta: rutas.hoy },
      { texto: 'Calendario', ruta: rutas.calendario },
      { texto: 'Mapa', ruta: rutas.mapa },
    ],
  },
  {
    titulo: 'Farmacias',
    enlaces: [{ texto: 'Sumá tu farmacia', ruta: rutas.sumarFarmacia }],
  },
]
