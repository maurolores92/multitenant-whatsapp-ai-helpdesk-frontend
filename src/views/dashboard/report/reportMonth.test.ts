import { describe, expect, it } from 'vitest'
import { currentMonthKey, monthLabel, reportMonthOptions, resolveReportMonth, shiftMonth } from './reportMonth'

// 1/1/2027 01:00 UTC = 31/12/2026 22:00 en Argentina
const NEW_YEAR_UTC = new Date('2027-01-01T01:00:00Z')

describe('reportMonth', () => {
  it('usa el mes de Argentina, no el de UTC', () => {
    expect(currentMonthKey(NEW_YEAR_UTC)).toBe('2026-12')
  })

  it('suma y resta meses cruzando el año', () => {
    expect(shiftMonth('2027-01', -1)).toBe('2026-12')
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
  })

  it('nombra el mes', () => {
    expect(monthLabel('2026-11')).toBe('Noviembre 2026')
  })

  it('lista los meses del actual hacia atrás', () => {
    const options = reportMonthOptions(NEW_YEAR_UTC, 3)
    expect(options.map(option => option.key)).toEqual(['2026-12', '2026-11', '2026-10'])
    expect(options[0].label).toBe('Diciembre 2026 (en curso)')
  })

  it('acepta un mes válido de la url y si no, usa el último cerrado', () => {
    expect(resolveReportMonth('2026-10', NEW_YEAR_UTC)).toBe('2026-10')
    expect(resolveReportMonth('2027-02', NEW_YEAR_UTC)).toBe('2026-11')
    expect(resolveReportMonth(undefined, NEW_YEAR_UTC)).toBe('2026-11')
    expect(resolveReportMonth('basura', NEW_YEAR_UTC)).toBe('2026-11')
  })
})
