import { describe, expect, it, vi } from 'vitest'

vi.mock('src/configs/api', () => ({ default: {} }))

import { describeAutoSync, describeSyncResults } from './useCollectionsSync'

describe('describeSyncResults', () => {
  it('resume el resultado de cada empresa', () => {
    expect(
      describeSyncResults([
        { company: 'HC', ok: true, accounts: 120 },
        { company: 'BK', ok: false, accounts: 0, error: 'timeout' }
      ])
    ).toBe('HC: 120 clientes con deuda · BK: no se pudo sincronizar')
    expect(describeSyncResults([{ company: 'BK', ok: true, accounts: 1 }])).toBe('BK: 1 cliente con deuda')
  })
})

describe('describeAutoSync', () => {
  it('indica la hora de la corrida diaria o que está desactivada', () => {
    expect(describeAutoSync({ autoSyncEnabled: true, syncTime: '06:00' })).toBe(
      'Se sincroniza sola todos los días a las 06:00 hs (hora argentina).'
    )
    expect(describeAutoSync({ autoSyncEnabled: false, syncTime: '06:00' })).toContain('desactivada')
  })
})
