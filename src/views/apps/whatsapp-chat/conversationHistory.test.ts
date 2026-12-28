import { describe, expect, it } from 'vitest'
import { applyLatestHistory, HISTORY_PAGE_SIZE, keepLoadedHistory, prependOlderHistory } from './conversationHistory'
import { ChatMessage, ConversationItem } from './types'

const message = (id: string) => ({ id, content: id } as ChatMessage)
const page = (size: number, prefix = 'm') => Array.from({ length: size }, (_, i) => message(`${prefix}${i}`))
const conversation = (id: string, fields: Partial<ConversationItem> = {}) =>
  ({ id, messages: [], ...fields } as unknown as ConversationItem)
const idsOf = (item: ConversationItem) => item.messages.map(m => m.id)

describe('applyLatestHistory', () => {
  it('debe ofrecer los anteriores solo si la página vino completa', () => {
    const conversations = [conversation('c1'), conversation('c2')]

    const [full] = applyLatestHistory(conversations, 'c1', page(HISTORY_PAGE_SIZE))
    const [short, other] = applyLatestHistory(conversations, 'c1', page(3))

    expect(full.hasOlderMessages).toBe(true)
    expect(short.hasOlderMessages).toBe(false)
    expect(other).toBe(conversations[1])
  })
})

describe('prependOlderHistory', () => {
  it('debe agregar los anteriores arriba sin repetir mensajes', () => {
    const conversations = [conversation('c1', { messages: [message('b'), message('c')], hasOlderMessages: true })]

    const [result] = prependOlderHistory(conversations, 'c1', [message('a'), message('b')])

    expect(idsOf(result)).toEqual(['a', 'b', 'c'])
    expect(result.hasOlderMessages).toBe(false)
  })
})

describe('keepLoadedHistory', () => {
  it('debe conservar el historial abierto y sumar el último mensaje si es nuevo', () => {
    const previous = [conversation('c1', { messages: [message('a'), message('b')], hasOlderMessages: true })]
    const reloaded = [conversation('c1', { messages: [message('c')], status: 'RESOLVED' })]

    const [result] = keepLoadedHistory(previous, reloaded)

    expect(idsOf(result)).toEqual(['a', 'b', 'c'])
    expect(result).toMatchObject({ status: 'RESOLVED', hasOlderMessages: true })
  })

  it('debe usar lo que trae la bandeja en los chats sin historial cargado', () => {
    const previous = [conversation('c1', { messages: [message('a')] })]
    const reloaded = [conversation('c1', { messages: [message('b')] })]

    const result = keepLoadedHistory(previous, reloaded)

    expect(result).toEqual(reloaded)
  })
})
