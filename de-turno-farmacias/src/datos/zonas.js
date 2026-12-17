/**
 * Zonas del Gran Tucumán (cada una tiene su propio cronograma de turnos).
 * insignia: variante de <Insignia> con la que se muestra la zona en el panel.
 */
export const zonas = [
  { valor: 'capital', etiqueta: 'Capital', nombreCompleto: 'San Miguel de Tucumán', insignia: 'horario' },
  { valor: 'yerba-buena', etiqueta: 'Yerba Buena', nombreCompleto: 'Yerba Buena', insignia: 'zona' },
  { valor: 'tafi-viejo', etiqueta: 'Tafí Viejo', nombreCompleto: 'Tafí Viejo', insignia: 'noche' },
  { valor: 'banda', etiqueta: 'Banda del Río Salí', nombreCompleto: 'Banda del Río Salí', insignia: 'lima' },
]

/** Clave de localStorage donde se guarda la zona elegida a mano. */
export const CLAVE_ZONA = 'deTurno:zona'
