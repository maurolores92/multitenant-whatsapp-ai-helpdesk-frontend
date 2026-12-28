import { describe, expect, it } from 'vitest'

import { TicketItem, TicketStatus } from '../types'
import { TAB_PREDICATES } from './useTicketFilters'

const ticketWith = (status: TicketStatus) => ({ status, serviceType: 'REMOTE_WHATSAPP' }) as TicketItem

const ALL_STATUSES: TicketStatus[] = [
  'OPEN',
  'ASSIGNED',
  'IN_PROGRESS',
  'WAITING_PARTS',
  'WORKSHOP',
  'SCHEDULED_VISIT',
  'ATTENDED',
  'RESOLVED',
  'CANCELLED'
]

const [todos, pendientes, , , , atendidos, resueltos, cancelados] = TAB_PREDICATES

describe('pestañas del listado de tickets', () => {
  it('"Todos" muestra solo los que esperan la orden en el ERP: oculta atendidos, resueltos y cancelados', () => {
    const visibles = ALL_STATUSES.filter(status => todos(ticketWith(status)))

    expect(visibles).toEqual(['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'WAITING_PARTS', 'WORKSHOP', 'SCHEDULED_VISIT'])
  })

  it('"Pendientes" muestra solo los tickets en estado Pendiente', () => {
    expect(ALL_STATUSES.filter(status => pendientes(ticketWith(status)))).toEqual(['OPEN'])
  })

  it('los atendidos, los resueltos y los cancelados tienen cada uno su pestaña', () => {
    expect(ALL_STATUSES.filter(status => atendidos(ticketWith(status)))).toEqual(['ATTENDED'])
    expect(ALL_STATUSES.filter(status => resueltos(ticketWith(status)))).toEqual(['RESOLVED'])
    expect(ALL_STATUSES.filter(status => cancelados(ticketWith(status)))).toEqual(['CANCELLED'])
  })

  it('los atendidos, los resueltos y los cancelados no aparecen en ninguna otra pestaña', () => {
    const others = TAB_PREDICATES.slice(0, 5)

    for (const serviceType of ['ONSITE_PHYSICAL', 'REMOTE_WHATSAPP'] as const) {
      for (const status of ['ATTENDED', 'RESOLVED', 'CANCELLED'] as const) {
        const ticket = { status, serviceType } as TicketItem

        expect(others.some(isInTab => isInTab(ticket))).toBe(false)
      }
    }
  })

  it('un ticket activo sigue apareciendo en su modalidad', () => {
    const [, , visita, , remoto] = TAB_PREDICATES

    expect(visita({ status: 'SCHEDULED_VISIT', serviceType: 'ONSITE_PHYSICAL' } as TicketItem)).toBe(true)
    expect(remoto({ status: 'IN_PROGRESS', serviceType: 'REMOTE_WHATSAPP' } as TicketItem)).toBe(true)
  })
})
