/** Rutas de la app. Las que todavía no tienen página caen en el 404. */
export const rutas = {
  hoy: '/',
  mapa: '/mapa',
  calendario: '/calendario',
  consultar: '/consultar',
  guardadas: '/guardadas',
  elegirZona: '/elegir-zona',
  contacto: '/contacto',
  legal: '/legal',
  admin: '/admin',
  muestrario: '/muestrario', // TEMPORAL
  // No es una página: abre la ventana "Sumá tu farmacia" encima de la página actual
  sumarFarmacia: '?sumar=1',
}

/** Parámetro de la URL que abre la ventana "Sumá tu farmacia". */
export const PARAM_SUMAR = 'sumar'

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
    titulo: 'Ayuda',
    enlaces: [
      { texto: 'Contacto', ruta: rutas.contacto },
      { texto: 'Aviso legal y privacidad', ruta: rutas.legal },
    ],
  },
  {
    titulo: 'Farmacias',
    enlaces: [
      { texto: 'Sumá tu farmacia', ruta: rutas.sumarFarmacia },
      { texto: 'Acceso administradores', ruta: rutas.admin },
    ],
  },
]
