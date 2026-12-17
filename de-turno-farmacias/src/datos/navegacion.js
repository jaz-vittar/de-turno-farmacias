/** Rutas de la app. Las que todavía no tienen página caen en el 404. */
export const rutas = {
  hoy: '/',
  // Secciones de la página de inicio en computadora (ahí el mapa y el calendario están en el inicio)
  mapa: '/#mapa',
  calendario: '/#calendario',
  // Pestañas del celular (barra de abajo). También funcionan en computadora.
  paginaMapa: '/mapa',
  paginaCalendario: '/calendario',
  consultar: '/consultar',
  mas: '/mas',
  masContacto: '/mas/contacto',
  masSumar: '/mas/sumar',
  masSobre: '/mas/sobre',
  masLegal: '/mas/legal',
  elegirZona: '/elegir-zona',
  admin: '/admin',
  recuperarAcceso: '/admin/recuperar',
  // A esta la lleva el link del email: /admin/nueva-contrasena?token=… (&invitacion=1 si es una invitación)
  nuevaContrasena: '/admin/nueva-contrasena',
  // Panel de administración (piden sesión iniciada)
  adminTurnos: '/admin/turnos',
  adminFarmacias: '/admin/farmacias',
  adminImportar: '/admin/importar',
  adminPerfil: '/admin/perfil',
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

/**
 * Ruta para ver una farmacia en el mapa: en computadora el mapa está en el inicio,
 * en el celular es la pestaña Mapa.
 */
export const rutaFarmaciaEnMapa = (id, celular = false) =>
  `${celular ? rutas.paginaMapa : rutas.hoy}?farmacia=${encodeURIComponent(id)}`

export const enlacesEncabezado = [
  { texto: 'Turnos de hoy', ruta: rutas.hoy },
  { texto: 'Mapa', ruta: rutas.mapa },
  { texto: 'Calendario', ruta: rutas.calendario },
  { texto: 'Consultar medicamento', ruta: rutas.consultar },
]

export const accionEncabezado = { texto: 'Sumá tu farmacia', ruta: rutas.sumarFarmacia }

// Más queda marcado también en sus páginas internas (/mas/contacto...)
export const itemsNavInferior = [
  { etiqueta: 'Turnos', icono: 'lista', ruta: rutas.hoy },
  { etiqueta: 'Mapa', icono: 'mapa', ruta: rutas.paginaMapa },
  { etiqueta: 'Calendario', icono: 'calendario', ruta: rutas.paginaCalendario },
  { etiqueta: 'Consultar', icono: 'buscar', ruta: rutas.consultar },
  { etiqueta: 'Más', icono: 'menu', ruta: rutas.mas },
]

/** Opciones de la pestaña Más en el celular. */
export const opcionesMas = [
  { texto: 'Contacto', icono: 'sobre', ruta: rutas.masContacto },
  { texto: 'Sumá tu farmacia', icono: 'tienda', ruta: rutas.masSumar },
  { texto: 'Sobre De Turno', icono: 'info', ruta: rutas.masSobre },
  { texto: 'Aviso legal y privacidad', icono: 'escudo', ruta: rutas.masLegal },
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
