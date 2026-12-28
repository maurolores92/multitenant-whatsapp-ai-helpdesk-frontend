import { describe, expect, it } from 'vitest'

import { describeChatHandler, describeConversationChip, resolveChatHandlerKind } from './chatHandler'

const ana = { id: 'u1', name: 'Ana', role: 'OPERATOR' }

describe('quién atiende un chat tomado', () => {
  it('muestra al usuario asignado, nunca a quien solo mira el chat', () => {
    expect(describeChatHandler(ana)).toBe('Ana')
    expect(describeChatHandler(null)).toBe('WhatsApp Business (celular)')
  })

  it('distingue si lo atiende uno mismo, otro usuario o el celular', () => {
    expect(resolveChatHandlerKind(ana, 'Ana')).toBe('me')
    expect(resolveChatHandlerKind(ana, 'Juan')).toBe('other-user')
    expect(resolveChatHandlerKind(null, 'Juan')).toBe('business-app')
  })
})

describe('chip de estado en la bandeja', () => {
  const base = { status: 'WAITING_AGENT' as const, isVip: false, assignedUser: null }

  it('un Cliente VIP muestra su chip mientras el chat siga abierto', () => {
    expect(describeConversationChip({ ...base, isVip: true }).label).toBe('Cliente VIP')
    expect(describeConversationChip({ ...base, isVip: true, status: 'AGENT_HANDLING', assignedUser: ana }).label).toBe(
      'Cliente VIP'
    )
    expect(describeConversationChip({ ...base, isVip: true, status: 'RESOLVED' }).label).toBe('Finalizado')
  })

  it('sin VIP mantiene los estados de siempre y nunca dice "Operador"', () => {
    expect(describeConversationChip({ ...base, status: 'BOT_HANDLING' }).label).toBe('IA Activa')
    expect(describeConversationChip(base).label).toBe('Requiere Técnico')
    expect(describeConversationChip({ ...base, status: 'AGENT_HANDLING', assignedUser: ana }).label).toBe(
      'Atiende: Ana'
    )
    expect(describeConversationChip({ ...base, status: 'AGENT_HANDLING' }).label).toBe('WhatsApp Business')
  })
})
