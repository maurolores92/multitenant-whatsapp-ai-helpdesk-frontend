import { describe, expect, it } from 'vitest'
import { savingsSchema } from './savingsSchema'
import { toPayload } from './types'

const values = (overrides = {}) => ({
  hourlyCost: 6000,
  workStart: '08:00',
  workEnd: '18:00',
  tasks: [{ key: 'TS_AI_RESOLVED_CHAT', minutes: 8 }],
  ...overrides
})

describe('savingsSchema', () => {
  it('acepta una configuración válida', () => {
    expect(savingsSchema.isValidSync(values())).toBe(true)
  })

  it.each([
    ['un horario que termina antes de empezar', { workStart: '18:00', workEnd: '08:00' }],
    ['un costo negativo', { hourlyCost: -1 }],
    ['minutos fuera de rango', { tasks: [{ key: 'TS_AI_TICKET', minutes: 500 }] }]
  ])('rechaza %s', (_case, overrides) => {
    expect(savingsSchema.isValidSync(values(overrides))).toBe(false)
  })
})

describe('toPayload', () => {
  it('arma los minutos por tarea como espera el backend', () => {
    expect(toPayload(values()).taskMinutes).toEqual({ TS_AI_RESOLVED_CHAT: 8 })
  })
})
