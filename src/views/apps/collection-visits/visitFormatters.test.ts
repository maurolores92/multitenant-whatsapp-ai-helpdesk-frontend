import { describe, expect, it } from 'vitest'

import { CollectionVisit } from './types'
import {
  argentinaToday,
  countVisits,
  filterVisits,
  formatVisitDate,
  toVisitFormValues,
  toVisitPayload,
  visitTiming
} from './visitFormatters'

const visit = (overrides: Partial<CollectionVisit> = {}): CollectionVisit => ({
  id: 'v1',
  clientCode: 'C0101',
  businessName: 'Distribuidora del Sur SRL',
  conversationId: null,
  scheduledDate: '2026-12-30',
  timeFrom: '09:00',
  timeTo: '12:00',
  address: 'JUJUY 1315',
  contactName: 'Laura',
  contactPhone: null,
  paymentMethod: 'CASH',
  amount: 320000,
  notes: null,
  status: 'SCHEDULED',
  collectorName: null,
  collectedAmount: null,
  resultNotes: null,
  closedAt: null,
  createdByAi: true,
  createdAt: '2026-12-28T13:00:00.000Z',
  updatedAt: '2026-12-28T13:00:00.000Z',
  ...overrides
})

const TODAY = '2026-12-30'

describe('fechas de la agenda', () => {
  it('usa el día argentino y no corre la fecha de la visita', () => {
    expect(argentinaToday(new Date('2026-12-31T02:00:00.000Z'))).toBe('2026-12-30')
    expect(formatVisitDate('2026-12-30')).toBe('mié 30/12/2026')
  })

  it('clasifica las programadas en hoy, próximas y atrasadas', () => {
    expect(visitTiming(visit(), TODAY)).toBe('today')
    expect(visitTiming(visit({ scheduledDate: '2027-01-04' }), TODAY)).toBe('upcoming')
    expect(visitTiming(visit({ scheduledDate: '2026-12-29' }), TODAY)).toBe('overdue')
    expect(visitTiming(visit({ status: 'COLLECTED', scheduledDate: '2026-12-29' }), TODAY)).toBe('closed')
  })
})

describe('countVisits', () => {
  it('cuenta las visitas y suma lo cobrado en el mes', () => {
    const counts = countVisits(
      [
        visit(),
        visit({ id: 'v2', scheduledDate: '2027-01-04' }),
        visit({ id: 'v3', scheduledDate: '2026-12-28' }),
        visit({ id: 'v4', status: 'COLLECTED', collectedAmount: 100000, closedAt: '2026-12-29T15:00:00.000Z' }),
        visit({ id: 'v5', status: 'COLLECTED', collectedAmount: 50000, closedAt: '2026-11-20T15:00:00.000Z' })
      ],
      TODAY
    )

    expect(counts).toEqual({ today: 1, upcoming: 1, overdue: 1, collectedAmount: 100000, collectedCount: 1 })
  })
})

describe('filterVisits', () => {
  const visits = [
    visit({ id: 'cerrada', status: 'CANCELLED', closedAt: '2026-12-29T15:00:00.000Z' }),
    visit({ id: 'proxima', scheduledDate: '2027-01-04', businessName: 'Papelera SA' }),
    visit({ id: 'atrasada', scheduledDate: '2026-12-28' }),
    visit({ id: 'hoy-tarde', timeFrom: '14:00', timeTo: '18:00' })
  ]

  it('ordena las programadas por fecha y franja, con las atrasadas primero', () => {
    expect(filterVisits(visits, 'UPCOMING', '', TODAY).map(item => item.id)).toEqual([
      'atrasada',
      'hoy-tarde',
      'proxima'
    ])
    expect(
      filterVisits(visits, 'ALL', '', TODAY)
        .map(item => item.id)
        .at(-1)
    ).toBe('cerrada')
  })

  it('filtra por vista y por búsqueda', () => {
    expect(filterVisits(visits, 'TODAY', '', TODAY).map(item => item.id)).toEqual(['hoy-tarde'])
    expect(filterVisits(visits, 'CLOSED', '', TODAY).map(item => item.id)).toEqual(['cerrada'])
    expect(filterVisits(visits, 'ALL', 'papelera', TODAY).map(item => item.id)).toEqual(['proxima'])
  })
})

describe('formulario', () => {
  it('envía el monto cobrado solo si la visita quedó cobrada', () => {
    const values = toVisitFormValues(visit())

    expect(toVisitPayload(values)).not.toHaveProperty('collectedAmount')
    expect(toVisitPayload({ ...values, status: 'COLLECTED' }).collectedAmount).toBe(320000)
    expect(toVisitPayload({ ...values, status: 'COLLECTED', collectedAmount: 1000 }).collectedAmount).toBe(1000)
  })
})
