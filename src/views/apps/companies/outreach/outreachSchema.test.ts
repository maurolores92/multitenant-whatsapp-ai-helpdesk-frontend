import { describe, expect, it } from 'vitest'
import { outreachSchema } from './outreachSchema'

const campaign = (overrides = {}) => ({
  isEnabled: true,
  firstSendDay: 20,
  sendDays: 3,
  sendTimes: ['09:00', '15:30'],
  messages: { initial: { templateName: 'pedido_contador' }, insistences: [], final: {} },
  ...overrides
})

describe('outreachSchema', () => {
  it('acepta una campaña válida', () => {
    expect(outreachSchema.isValidSync(campaign())).toBe(true)
  })

  it.each([
    ['termina después del día 28', { firstSendDay: 27, sendDays: 3 }],
    ['repite un horario', { sendTimes: ['09:00', '09:00'] }],
    ['tiene los horarios desordenados', { sendTimes: ['15:00', '09:00'] }],
    ['tiene un horario inexistente', { sendTimes: ['24:00'] }],
    ['no tiene horarios', { sendTimes: [] }],
    ['usa mayúsculas en la plantilla', { messages: { initial: { templateName: 'Pedido' } } }]
  ])('rechaza una campaña que %s', (_case, overrides) => {
    expect(outreachSchema.isValidSync(campaign(overrides))).toBe(false)
  })
})
