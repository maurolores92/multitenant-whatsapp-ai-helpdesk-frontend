import { describe, expect, it } from 'vitest'
import {
  changeOrNull,
  describeSlot,
  formatDuration,
  formatResolution,
  isWorkSlot,
  offHoursShare
} from './performanceFormatters'

const WORK = { startMinutes: 8 * 60, endMinutes: 18 * 60 }

describe('formatDuration', () => {
  it.each([
    [null, '—'],
    [45, '45 s'],
    [720, '12 min'],
    [3600, '1 h'],
    [4800, '1 h 20 min']
  ])('%s -> %s', (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected)
  })
})

describe('formatResolution', () => {
  it('muestra horas hasta 2 días y después días', () => {
    expect(formatResolution(4.5)).toBe('4,5 h')
    expect(formatResolution(60)).toBe('2,5 días')
    expect(formatResolution(null)).toBe('—')
  })
})

describe('changeOrNull', () => {
  it('no compara si falta el dato de uno de los períodos', () => {
    expect(changeOrNull(10, null)).toBeNull()
    expect(changeOrNull(12, 10)).toEqual({ direction: 'up', percent: 20 })
  })
})

describe('franjas horarias', () => {
  it('reconoce el horario laboral de lunes a viernes', () => {
    expect(isWorkSlot(0, 8, WORK)).toBe(true)
    expect(isWorkSlot(0, 17, WORK)).toBe(true)
    expect(isWorkSlot(0, 18, WORK)).toBe(false)
    expect(isWorkSlot(5, 10, WORK)).toBe(false)
    expect(describeSlot(0, 9)).toBe('lunes de 9 a 10 h')
  })

  it('calcula el porcentaje de consultas fuera de horario', () => {
    const counts = Array.from({ length: 7 }, () => Array<number>(24).fill(0))
    counts[0][10] = 3 // lunes 10 h: en horario
    counts[6][11] = 1 // domingo: fuera
    expect(offHoursShare(counts, WORK)).toBe(25)
    expect(
      offHoursShare(
        Array.from({ length: 7 }, () => Array<number>(24).fill(0)),
        WORK
      )
    ).toBeNull()
  })
})
