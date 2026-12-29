import { describe, expect, it, vi } from 'vitest'

vi.mock('src/configs/api', () => ({ default: {} }))

import { describeSyncResults } from './useCollectionsSync'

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
