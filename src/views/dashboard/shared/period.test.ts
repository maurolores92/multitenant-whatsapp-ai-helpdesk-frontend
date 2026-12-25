import { describe, expect, it } from 'vitest'
import { describeChange, isPeriodReady, periodQuery } from './period'
import { formatHours, formatWorkdays } from './dashboardFormatters'

describe('periodQuery', () => {
  it('manda solo el período, o el rango si es personalizado', () => {
    expect(periodQuery({ period: 'month' })).toBe('period=month')
    expect(periodQuery({ period: 'custom', from: '2026-12-01', to: '2026-12-10' })).toBe(
      'period=custom&from=2026-12-01&to=2026-12-10'
    )
  })
})

describe('isPeriodReady', () => {
  it('espera a que el rango personalizado esté completo y en orden', () => {
    expect(isPeriodReady({ period: 'last_month' })).toBe(true)
    expect(isPeriodReady({ period: 'custom', from: '2026-12-01' })).toBe(false)
    expect(isPeriodReady({ period: 'custom', from: '2026-12-10', to: '2026-12-01' })).toBe(false)
  })
})

describe('describeChange', () => {
  it('calcula la variación contra el período anterior', () => {
    expect(describeChange(120, 100)).toEqual({ direction: 'up', percent: 20 })
    expect(describeChange(50, 100)).toEqual({ direction: 'down', percent: -50 })
    expect(describeChange(7, 7)).toEqual({ direction: 'flat', percent: 0 })
  })

  it('no inventa un porcentaje si antes no había nada', () => {
    expect(describeChange(10, 0)).toEqual({ direction: 'up', percent: null })
  })
})

describe('formatHours / formatWorkdays', () => {
  it('muestra las horas y su equivalencia en jornadas', () => {
    expect(formatHours(12.5)).toBe('12,5 h')
    expect(formatWorkdays(12)).toBe('≈ 1,5 jornadas de 8 h')
    expect(formatWorkdays(8)).toBe('≈ 1 jornada de 8 h')
    expect(formatWorkdays(0.5)).toBeNull()
  })
})
