import { describe, expect, it } from 'vitest'
import { mapConversation } from 'src/views/apps/whatsapp-chat/conversationMapper'
import { mapApiSuppliesTicket } from 'src/views/apps/supplies-tickets/types'
import { mapApiTicket } from 'src/views/apps/tickets/ticketMapper'
import { handleDemoRequest } from './router'
import { createSeed, DEMO_USER_ID } from './seed'

const createApi = () => {
  const db = createSeed()

  return (method: string, path: string, { body, params }: { body?: object; params?: object } = {}) =>
    handleDemoRequest(db, { method, path, body, params }) as any
}

describe('API de la demo', () => {
  it('da acceso de administrador sin las pantallas que usan servicios externos', () => {
    const { user, permissions } = createApi()('get', '/auth/me')

    expect(user).toMatchObject({ id: DEMO_USER_ID, role: 'ADMIN' })
    expect(permissions).toContain('READ_CHATS')
    expect(permissions).not.toContain('MANAGE_TECHNICAL_AI')
  })

  it('entrega chats y tickets con el formato que esperan las pantallas', () => {
    const api = createApi()
    const [chat] = api('get', '/chat/conversations', { params: { area: 'TECHNICAL_SERVICE' } }).map(mapConversation)

    expect(chat).toMatchObject({ status: 'WAITING_AGENT', unreadCount: 2, ticket: { id: 'ticket-1048' } })
    expect(mapApiTicket(api('get', '/tickets')[0])).toMatchObject({ id: 'TCK-1048', isUnregistered: false })
    expect(mapApiSuppliesTicket(api('get', '/tickets/supplies')[0])).toMatchObject({
      id: 'INS-2012',
      contractType: 'TYM 2'
    })
  })

  it('toma un chat, responde y lo devuelve a la IA', () => {
    const api = createApi()
    const path = '/chat/conversations/conversation-1'
    const find = () => api('get', '/chat/conversations').find((chat: any) => chat.id === 'conversation-1')

    api('patch', `${path}/take-over`)
    api('post', `${path}/messages`, { body: { content: 'Vamos esta tarde' } })
    expect(find()).toMatchObject({ status: 'AGENT_HANDLING', unreadCount: 0, assignedUser: { id: DEMO_USER_ID } })
    expect(find().messages[0].content).toBe('Vamos esta tarde')

    api('patch', `${path}/release-to-bot`)
    expect(find()).toMatchObject({ status: 'BOT_HANDLING', assignedUser: null })
  })

  it('avisa la orden de servicio en el chat del ticket', () => {
    const api = createApi()
    const body = { serviceOrderNumber: '20500', customMessage: 'Orden 20500' }

    expect(api('post', '/tickets/ticket-1048/notify-service-order', { body })).toEqual({ deliveryStatus: 'SENT' })
    expect(api('post', '/tickets/ticket-1045/notify-service-order', { body })).toEqual({ deliveryStatus: null })
    expect(api('get', '/chat/conversations/conversation-1/messages').at(-1).content).toBe('Orden 20500')
  })

  it('genera la orden en el ERP simulado con el número siguiente, una sola vez por ticket', () => {
    const api = createApi()

    expect(api('post', '/tickets/ticket-1048/erp-service-order')).toEqual({
      serviceOrderNumber: '20419',
      created: true
    })
    expect(api('post', '/tickets/ticket-1048/erp-service-order')).toEqual({
      serviceOrderNumber: '20419',
      created: false
    })
  })

  it('separa los clientes del ERP de los contactos de WhatsApp', () => {
    const api = createApi()

    expect(api('get', '/erp-customers', { params: { origin: 'erp', page: '1', pageSize: '2' } })).toMatchObject({
      total: 5,
      items: { length: 2 }
    })
    expect(api('get', '/erp-customers', { params: { origin: 'whatsapp' } }).total).toBe(1)
    expect(api('get', '/erp-customers', { params: { origin: 'erp', contractType: 'TYM 2' } }).total).toBe(1)
    expect(api('get', '/erp-customers/customer-1').tickets[0].equipmentName).toBe('Ricoh IM 430F')
  })

  it('un contador confirmado pasa el cliente a listo', () => {
    const api = createApi()
    expect(api('get', '/accounting-clients/summary')).toEqual({ missing: 3, media: 1, noData: 1, done: 2 })

    api('patch', '/accounting-clients/accounting-3/counters/reading-3/confirm')
    api('post', '/accounting-clients/accounting-4/counters', { body: { value: 36000 } })

    expect(api('get', '/accounting-clients/summary')).toEqual({ missing: 2, media: 0, noData: 1, done: 4 })
    expect(api('delete', '/accounting-clients/accounting-3/counters/reading-3')).toEqual([])
  })

  it('cuida los usuarios: sin contraseñas, sin correos repetidos y sin perder el acceso propio', () => {
    const api = createApi()
    const body = { name: 'Eva Sol', email: 'eva@demo.test', password: 'secreta', role: 'ADMIN', permissions: [] }

    expect(api('post', '/users', { body })).not.toHaveProperty('password')
    expect(() => api('post', '/users', { body })).toThrow('Ya existe')
    expect(() => api('patch', `/users/${DEMO_USER_ID}/toggle-status`)).toThrow('tu propio usuario')
    api('patch', `/users/${DEMO_USER_ID}`, { body: { name: 'Yo', email: 'yo@demo.test', role: 'OPERATOR' } })
    expect(api('get', '/auth/me').user).toMatchObject({ name: 'Yo', role: 'ADMIN' })
  })

  it('explica lo que la demo no incluye', () => {
    expect(() => createApi()('get', '/accounting-clients/counters/export')).toThrow('La demo no incluye')
  })

  it('pasa un ticket de Insumos a Soporte Técnico y al revés', () => {
    const api = createApi()
    const [ticket] = api('get', '/tickets/supplies')

    api('patch', `/tickets/supplies/${ticket.id}/move-to-support`)
    const inSupport = api('get', '/tickets').some((t: { id: string }) => t.id === ticket.id)
    api('patch', `/tickets/${ticket.id}/move-to-supplies`)
    const inSupplies = api('get', '/tickets/supplies').some((t: { id: string }) => t.id === ticket.id)

    expect([inSupport, inSupplies]).toEqual([true, true])
  })
})
