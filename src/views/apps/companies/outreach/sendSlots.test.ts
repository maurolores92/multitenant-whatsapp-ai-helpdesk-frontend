import { describe, expect, it } from 'vitest'
import { describeSlot, isAscending, nextSendTime } from './sendSlots'

describe('describeSlot', () => {
  it('reparte los envíos en los horarios del primer día', () => {
    const times = ['09:00', '13:00', '17:00']
    expect(describeSlot(0, times)).toEqual({ day: 1, time: '09:00' })
    expect(describeSlot(2, times)).toEqual({ day: 1, time: '17:00' })
  })

  it('con menos horarios que mensajes, sigue al día siguiente', () => {
    expect(describeSlot(1, ['09:00'])).toEqual({ day: 2, time: '09:00' })
    expect(describeSlot(2, ['09:00', '15:00'])).toEqual({ day: 2, time: '09:00' })
  })
})

describe('nextSendTime', () => {
  it('propone una hora después del último horario', () => {
    expect(nextSendTime(['09:00', '13:30'])).toBe('14:30')
  })

  it('no pasa de las 23:59 y arranca a las 09:00 si no hay horarios', () => {
    expect(nextSendTime(['23:30'])).toBe('23:59')
    expect(nextSendTime([])).toBe('09:00')
  })
})

describe('isAscending', () => {
  it('exige que cada horario sea más tarde que el anterior', () => {
    expect(isAscending(['09:00', '13:00'])).toBe(true)
    expect(isAscending(['13:00', '09:00'])).toBe(false)
    expect(isAscending(['09:00', '09:00'])).toBe(false)
  })
})
