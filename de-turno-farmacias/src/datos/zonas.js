/** Zonas del Gran Tucumán (cada una tiene su propio cronograma de turnos). */
export const zonas = [
  { valor: 'capital', etiqueta: 'Capital', nombreCompleto: 'San Miguel de Tucumán' },
  { valor: 'yerba-buena', etiqueta: 'Yerba Buena', nombreCompleto: 'Yerba Buena' },
  { valor: 'tafi-viejo', etiqueta: 'Tafí Viejo', nombreCompleto: 'Tafí Viejo' },
  { valor: 'banda', etiqueta: 'Banda del Río Salí', nombreCompleto: 'Banda del Río Salí' },
]

/** Clave de localStorage donde se guarda la zona elegida a mano. */
export const CLAVE_ZONA = 'deTurno:zona'
