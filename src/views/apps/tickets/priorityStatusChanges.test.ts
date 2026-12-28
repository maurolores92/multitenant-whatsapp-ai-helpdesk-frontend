import { describe, expect, it } from 'vitest'
import { buildPriorityStatusChanges } from './priorityStatusChanges'

describe('buildPriorityStatusChanges', () => {
  const ticket = { priority: 'MEDIUM', status: 'OPEN' } as const

  it('envía solo lo que cambió', () => {
    expect(buildPriorityStatusChanges(ticket, { priority: 'HIGH', status: 'OPEN' })).toEqual({ priority: 'HIGH' })
    expect(buildPriorityStatusChanges(ticket, { priority: 'MEDIUM', status: 'IN_PROGRESS' })).toEqual({
      status: 'IN_PROGRESS'
    })
    expect(buildPriorityStatusChanges(ticket, { priority: 'LOW', status: 'RESOLVED' })).toEqual({
      priority: 'LOW',
      status: 'RESOLVED'
    })
  })

  it('sin cambios no envía nada', () => {
    expect(buildPriorityStatusChanges(ticket, { priority: 'MEDIUM', status: 'OPEN' })).toEqual({})
  })
})
