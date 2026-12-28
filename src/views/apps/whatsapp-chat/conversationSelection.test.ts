import { describe, expect, it } from 'vitest'

import { keepSelectedConversation } from './conversationSelection'

const inbox = [{ id: 'c1' }, { id: 'c2' }]

describe('chat seleccionado al cargar la bandeja', () => {
  it('al entrar no abre ningún chat', () => {
    expect(keepSelectedConversation('', inbox)).toBe('')
  })

  it('mantiene el chat que el operador ya tenía abierto', () => {
    expect(keepSelectedConversation('c2', inbox)).toBe('c2')
  })

  it('si el chat abierto ya no está en la bandeja, no abre otro', () => {
    expect(keepSelectedConversation('c9', inbox)).toBe('')
  })
})
