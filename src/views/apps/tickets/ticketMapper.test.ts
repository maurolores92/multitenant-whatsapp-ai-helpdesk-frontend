import { describe, expect, it } from 'vitest'
import { describeTicketEquipment, mapApiTicket, matchesRegistrationFilter, matchesTicketSearch } from './ticketMapper'

const createdAt = '2026-12-01T12:00:00Z'

describe('mapApiTicket', () => {
  it('genera un código corto a partir del id', () => {
    expect(mapApiTicket({ id: 'abc-def-1877', createdAt }).id).toBe('TCK-1877')
    expect(mapApiTicket({ id: 'TCK-0042', createdAt }).id).toBe('TCK-0042')
  })

  it('muestra un guion cuando falta un dato', () => {
    expect(mapApiTicket({ createdAt })).toMatchObject({
      customerName: '—',
      phone: '—',
      equipmentName: 'Sin equipo identificado',
      isUnregistered: true
    })
  })
})

describe('filtros de tickets', () => {
  const ticket = mapApiTicket({
    id: 'x-1877',
    customer: { name: 'Marina Ledesma', companyName: 'Estudio Ledesma', externalCode: '1020' },
    createdAt
  })

  it('busca sin distinguir mayúsculas y acepta la búsqueda vacía', () => {
    expect(matchesTicketSearch(ticket, '  LEDESMA ')).toBe(true)
    expect(matchesTicketSearch(ticket, '')).toBe(true)
    expect(matchesTicketSearch(ticket, 'clínica')).toBe(false)
  })

  it('separa los clientes registrados en el ERP', () => {
    expect(matchesRegistrationFilter(ticket, 'REGISTERED')).toBe(true)
    expect(matchesRegistrationFilter(ticket, 'UNREGISTERED')).toBe(false)
  })
})

describe('describeTicketEquipment', () => {
  it('incluye el número de serie solo si se conoce', () => {
    const equipment = { name: 'Ricoh MP 301', serialNumber: 'DEMO-1' }

    expect(describeTicketEquipment(mapApiTicket({ equipmentId: 'e1', equipment, createdAt }))).toBe(
      'Ricoh MP 301 (S/N: DEMO-1)'
    )
    expect(
      describeTicketEquipment(mapApiTicket({ equipmentId: 'e1', equipment: { name: 'Ricoh MP 301' }, createdAt }))
    ).toBe('Ricoh MP 301')
  })

  it('usa lo que informó el cliente cuando no hay equipo identificado', () => {
    expect(describeTicketEquipment(mapApiTicket({ reportedEquipment: 'HP M428', createdAt }))).toBe('HP M428')
    expect(describeTicketEquipment(mapApiTicket({ createdAt }))).toBeNull()
  })
})
