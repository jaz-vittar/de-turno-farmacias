/**
 * Puntos de referencia para "Buscar cerca de" cuando no se usa la ubicación del celular.
 * corto: lo que se ve en el botón del encabezado en el celular.
 */
export const lugares = [
  { valor: 'centro', etiqueta: 'Centro (Plaza Independencia)', corto: 'Centro', nombre: 'el Centro', lat: -26.8303, lng: -65.2038 },
  { valor: 'yerba-buena', etiqueta: 'Yerba Buena', corto: 'Yerba Buena', nombre: 'Yerba Buena', lat: -26.8163, lng: -65.2760 },
  { valor: 'tafi-viejo', etiqueta: 'Tafí Viejo', corto: 'Tafí Viejo', nombre: 'Tafí Viejo', lat: -26.7322, lng: -65.2592 },
  { valor: 'banda', etiqueta: 'Banda del Río Salí', corto: 'La Banda', nombre: 'Banda del Río Salí', lat: -26.8350, lng: -65.1700 },
]

/** Valor especial del selector para usar el GPS. */
export const MI_UBICACION = 'mi-ubicacion'
