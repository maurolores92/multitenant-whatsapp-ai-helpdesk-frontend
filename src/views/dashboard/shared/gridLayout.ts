/** Columnas de la grilla de MUI */
const COLUMNS = 12

/**
 * Ancho de cada elemento para repartir `count` elementos en filas completas de hasta `maxPerRow`,
 * lo más parejas posible: 5 en filas de 4 -> una de 3 y otra de 2 (nunca una tarjeta sola en un cuarto).
 */
export const rowSizes = (count: number, maxPerRow: number): number[] => {
  if (count <= 0) return []
  const rows = Math.ceil(count / maxPerRow)
  const base = Math.floor(count / rows)
  const extra = count % rows

  return Array.from({ length: rows }, (_, row) => {
    const items = base + (row < extra ? 1 : 0)

    return Array<number>(items).fill(COLUMNS / items)
  }).flat()
}

export interface ResponsiveSize {
  xs: number
  sm: number
  md: number
}

/**
 * Tamaños responsivos para una fila de tarjetas: una por fila en el celular, de a dos en tablet y
 * hasta `maxPerRow` en escritorio, siempre ocupando las 12 columnas.
 */
export const cardGridSizes = (count: number, maxPerRow = 4): ResponsiveSize[] => {
  const sm = rowSizes(count, 2)
  const md = rowSizes(count, maxPerRow)

  return md.map((size, index) => ({ xs: 12, sm: sm[index], md: size }))
}
