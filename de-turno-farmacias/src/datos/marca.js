/** Cruz rellena en un cuadro de 48×48: se usa en los pines del mapa y en íconos chicos. */
export const CRUZ = 'M19.2 10h9.6v9.2h9.2v9.6h-9.2V38h-9.6v-9.2H10v-9.6h9.2z'

/**
 * Isotipo del logo (cuadro de 48×48, se dibuja con trazo):
 * cruz en contorno abierta arriba a la izquierda; su línea sigue hacia arriba como tallo de un brote.
 */
export const CRUZ_BROTE = 'M7 25V32H19V44H33V32H45V18H33V6H25M19 44V17'

/** Hojas del brote: arriba, izquierda y derecha. Rellenas y con el mismo trazo que la cruz. */
export const HOJAS = [
  'M19 17C23.5 13.4 22.4 6.8 19 5C15.6 6.8 14.5 13.4 19 17Z',
  'M18.5 23C17.1 17.9 11.2 16.6 8.5 19C8.8 22.6 13.9 25.7 18.5 23Z',
  'M19.5 21.5C24.1 24.2 29.2 21.1 29.5 17.5C26.8 15.1 20.9 16.4 19.5 21.5Z',
]
