import { describe, expect, it } from 'vitest'

import { describeChatHandler, resolveChatHandlerKind } from './chatHandler'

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
