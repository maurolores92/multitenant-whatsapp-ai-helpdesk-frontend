import { describe, expect, it } from 'vitest'
import { cardGridSizes, rowSizes } from './gridLayout'

/** Suma por filas: cada fila debe completar 12 columnas */
const rowsAreFull = (sizes: number[]) => {
  let filled = 0
  for (const size of sizes) {
    filled = (filled + size) % 12
  }

  return filled === 0
}

describe('rowSizes', () => {
  it('5 tarjetas en filas de hasta 5 -> una sola fila', () => {
    expect(rowSizes(5, 5)).toEqual([2.4, 2.4, 2.4, 2.4, 2.4])
  })

  it.each([
    [1, [12]],
    [2, [6, 6]],
    [3, [4, 4, 4]],
    [4, [3, 3, 3, 3]],
    [5, [4, 4, 4, 6, 6]],
    [6, [4, 4, 4, 4, 4, 4]],
    [7, [3, 3, 3, 3, 4, 4, 4]]
  ])('%i elementos en filas de hasta 4 -> %j', (count, expected) => {
    expect(rowSizes(count, 4)).toEqual(expected)
  })

  it('siempre completa las filas', () => {
    for (let count = 1; count <= 12; count++) {
      expect(rowsAreFull(rowSizes(count, 4))).toBe(true)
      expect(rowsAreFull(rowSizes(count, 3))).toBe(true)
      expect(rowsAreFull(rowSizes(count, 2))).toBe(true)
    }
  })

  it('sin elementos no devuelve nada', () => {
    expect(rowSizes(0, 4)).toEqual([])
  })
})

describe('cardGridSizes', () => {
  it('con una cantidad impar la última tarjeta ocupa toda la fila en tablet', () => {
    expect(cardGridSizes(3).map(size => size.sm)).toEqual([6, 6, 12])
    expect(cardGridSizes(3).map(size => size.md)).toEqual([4, 4, 4])
  })
})
