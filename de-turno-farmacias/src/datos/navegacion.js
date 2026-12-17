/** Rutas de la app. Las que todavía no tienen página caen en el 404. */
export const rutas = {
  hoy: '/',
  // Secciones de la página de inicio (cuando tengan página propia, se cambia acá y listo)
  mapa: '/#mapa',
  calendario: '/#calendario',
  consultar: '/#consultar',
  elegirZona: '/elegir-zona',
  admin: '/admin',
  recuperarAcceso: '/admin/recuperar',
  // Panel de administración (piden sesión iniciada)
  adminTurnos: '/admin/turnos',
  adminFarmacias: '/admin/farmacias',
  adminImportar: '/admin/importar',
  adminPerfil: '/admin/perfil',
  muestrario: '/muestrario', // TEMPORAL
  // No son páginas: abren una ventana encima de la página actual
  guardadas: '?guardadas=1',
  sumarFarmacia: '?sumar=1',
  comoFunciona: '?como-funciona=1',
  contacto: '?contacto=1',
  reportar: '?contacto=reportar', // "Escribinos" ya completado con "Un dato está mal"
  legal: '?legal=1',
}

/** Parámetros de la URL que abren las ventanas. */
export const PARAM_SUMAR = 'sumar'
export const PARAM_GUARDADAS = 'guardadas'
export const PARAM_COMO_FUNCIONA = 'como-funciona'
export const PARAM_CONTACTO = 'contacto'
export const PARAM_LEGAL = 'legal'

/** Ruta para ver una farmacia en el mapa de la página de inicio. */
export const rutaFarmaciaEnMapa = (id) => `${rutas.hoy}?farmacia=${encodeURIComponent(id)}`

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
    titulo: 'Buscar',
    enlaces: [
      { texto: 'Turnos de hoy', ruta: rutas.hoy },
      { texto: 'Mapa', ruta: rutas.mapa },
      { texto: 'Calendario de turnos', ruta: rutas.calendario },
      { texto: 'Consultar un medicamento', ruta: rutas.consultar },
      { texto: 'Mis guardadas', ruta: rutas.guardadas },
    ],
  },
  {
    titulo: 'Ayuda',
    enlaces: [
      { texto: 'Cómo funciona', ruta: rutas.comoFunciona },
      { texto: 'Contacto', ruta: rutas.contacto },
      { texto: 'Reportar un dato incorrecto', ruta: rutas.reportar },
      { texto: 'Aviso legal y privacidad', ruta: rutas.legal },
    ],
  },
  {
    titulo: 'Farmacias',
    enlaces: [
      { texto: 'Sumá tu farmacia', ruta: rutas.sumarFarmacia },
      { texto: 'Ingreso administradores', ruta: rutas.admin, icono: 'candado' },
    ],
  },
]
