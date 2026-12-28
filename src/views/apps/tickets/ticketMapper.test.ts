import { describe, expect, it } from 'vitest'
import {
  buildTicketChatHref,
  describeTicketEquipment,
  mapApiTicket,
  matchesRegistrationFilter,
  matchesTicketSearch
} from './ticketMapper'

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

describe('datos del equipo y del chat', () => {
  it('toma el ID del equipo del ERP y la conversación del ticket', () => {
    const ticket = mapApiTicket({
      equipment: { name: 'Ricoh MP 301 (ID 1234)', specifications: { internalCode: '1234' } },
      conversation: { id: 'conv-1' },
      createdAt
    })

    expect(ticket.equipmentInternalCode).toBe('1234')
    expect(ticket.conversationId).toBe('conv-1')
  })

  it('describe el equipo en una línea, sin número de serie', () => {
    const equipment = { name: 'Ricoh MP 301 (ID 1234)', serialNumber: 'S-1' }

    expect(describeTicketEquipment(mapApiTicket({ equipmentId: 'e1', equipment, createdAt }))).toBe(
      'Ricoh MP 301 (ID 1234)'
    )
    expect(describeTicketEquipment(mapApiTicket({ reportedEquipment: 'HP M428', createdAt }))).toBe(
      'Informado: HP M428'
    )
    expect(describeTicketEquipment(mapApiTicket({ createdAt }))).toBe('Sin equipo identificado')
  })

  it('el botón de chat abre la conversación del ticket', () => {
    expect(buildTicketChatHref('conv-1')).toBe('/chat/technical?chat=conv-1')
    expect(buildTicketChatHref('')).toBe('/chat/technical')
  })

  it('sin código ni conversación quedan vacíos', () => {
    expect(mapApiTicket({ createdAt })).toMatchObject({ equipmentInternalCode: '', conversationId: '' })
  })
})
