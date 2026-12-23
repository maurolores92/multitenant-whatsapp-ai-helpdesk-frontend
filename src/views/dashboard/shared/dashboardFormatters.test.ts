import { describe, expect, it } from 'vitest'
import { formatDateTime, formatDayKey, formatElapsed, percentage } from './dashboardFormatters'
import { buildLineAlerts } from './lineAlerts'
import { ModuleLine } from './types'

describe('formatos del panel', () => {
  it('muestra las fechas en hora argentina', () => {
    expect(formatDateTime('2026-12-13T02:05:00Z')).toBe('12/12, 23:05')
    expect(formatDateTime(null)).toBe('—')
    expect(formatDayKey('2026-12-03')).toBe('03/12')
  })

  it('resume el tiempo transcurrido', () => {
    const now = Date.parse('2026-12-03T12:00:00Z')

    expect(formatElapsed('2026-12-03T11:55:00Z', now)).toBe('hace 5 min')
    expect(formatElapsed('2026-12-03T10:00:00Z', now)).toBe('hace 2 h')
    expect(formatElapsed('2026-11-30T12:00:00Z', now)).toBe('hace 3 días')
  })

  it('no muestra un porcentaje cuando no hay datos', () => {
    expect(percentage(97, 142)).toBe(68)
    expect(percentage(0, 0)).toBeNull()
  })
})

describe('buildLineAlerts', () => {
  const line: ModuleLine = {
    id: 'a1',
    name: 'Soporte',
    whatsappStatus: 'DISCONNECTED',
    isActive: true,
    aiEnabled: false
  }

  it('avisa si la línea está desconectada o sin IA', () => {
    expect(buildLineAlerts([line], { expectsAi: true }).map(alert => alert.key)).toEqual([
      'a1-disconnected',
      'a1-ai-off'
    ])
    expect(buildLineAlerts([line], { expectsAi: false })).toHaveLength(1)
  })

  it('ignora las líneas inactivas', () => {
    expect(buildLineAlerts([{ ...line, isActive: false }], { expectsAi: true })).toEqual([])
    expect(buildLineAlerts(null, { expectsAi: true })).toEqual([])
  })
})
