import { describe, expect, it } from 'vitest'
import { applyMessageStatus, mapBackendMessage, mapConversation } from './conversationMapper'

const message = (overrides = {}) => ({
  id: 'm1',
  senderType: 'BOT',
  content: 'Hola',
  createdAt: '2026-12-01T12:00:00Z',
  ...overrides
})

describe('mapBackendMessage', () => {
  it.each([
    [{ senderType: 'BOT' }, 'Asistente IA Oficial'],
    [{ senderType: 'AGENT', senderUser: { name: 'Laura' } }, 'Laura'],
    [{ senderType: 'AGENT' }, 'WhatsApp Business (Celular)'],
    [{ senderType: 'CUSTOMER' }, 'Marina']
  ])('identifica quién escribió: %o', (overrides, expected) => {
    expect(mapBackendMessage(message(overrides), 'Marina').senderName).toBe(expected)
  })
})

describe('mapConversation', () => {
  it('completa los datos que faltan sin inventarlos', () => {
    const conversation = mapConversation({ id: 'c1', status: 'BOT_HANDLING' })

    expect(conversation.customer).toMatchObject({ name: 'Cliente WhatsApp', phone: '', address: '—' })
    expect(conversation).toMatchObject({
      ticket: null,
      equipments: [],
      messages: [],
      lastMessagePreview: 'Sin mensajes recientes',
      messageCount: 0,
      unreadCount: 0
    })
  })

  it('usa el total de mensajes que informa el backend, no los que trae la bandeja', () => {
    const conversation = mapConversation({ id: 'c1', messages: [message()], _count: { messages: 12 } })

    expect(conversation.messageCount).toBe(12)
    expect(conversation.lastMessagePreview).toBe('Hola')
  })
})

describe('applyMessageStatus', () => {
  it('actualiza solo el mensaje indicado', () => {
    const conversations = [
      mapConversation({ id: 'c1', messages: [message()] }),
      mapConversation({ id: 'c2', messages: [message()] })
    ]

    const [updated, untouched] = applyMessageStatus(conversations, {
      conversationId: 'c1',
      messageId: 'm1',
      deliveryStatus: 'FAILED',
      deliveryError: 'Número inválido'
    })

    expect(updated.messages[0]).toMatchObject({ deliveryStatus: 'FAILED', deliveryError: 'Número inválido' })
    expect(untouched).toBe(conversations[1])
  })
})
