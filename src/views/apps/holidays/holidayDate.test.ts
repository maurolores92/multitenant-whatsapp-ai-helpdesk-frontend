import { describe, expect, it } from 'vitest'
import { formatHolidayDate, todayInArgentina } from './holidayDate'

describe('holidayDate', () => {
  it('debe mostrar el mismo día que se cargó', () => {
    const result = formatHolidayDate('2027-01-01')

    expect(result).toBe('viernes, 1 de enero de 2027')
  })

  it('debe usar el día de Argentina aunque en otro huso ya sea mañana', () => {
    const result = todayInArgentina(new Date('2027-01-01T02:30:00Z'))

    expect(result).toBe('2026-12-31')
  })
})
