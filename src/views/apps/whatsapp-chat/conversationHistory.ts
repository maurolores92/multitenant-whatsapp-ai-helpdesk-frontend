// ** Types
import { ChatMessage, ConversationItem } from './types'

/** Mensajes por página que devuelve el servidor (MESSAGES_PAGE_SIZE en el backend). */
export const HISTORY_PAGE_SIZE = 100

const updateConversation = (
  conversations: ConversationItem[],
  convId: string,
  change: (conversation: ConversationItem) => Partial<ConversationItem>
) => conversations.map(c => (c.id === convId ? { ...c, ...change(c) } : c))

/** Muestra los últimos mensajes recibidos del servidor. Una página completa indica que puede haber anteriores. */
export const applyLatestHistory = (conversations: ConversationItem[], convId: string, page: ChatMessage[]) =>
  updateConversation(conversations, convId, () => ({
    messages: page,
    hasOlderMessages: page.length >= HISTORY_PAGE_SIZE
  }))

/** Agrega arriba una página de mensajes anteriores, sin repetir los que ya estaban. */
export const prependOlderHistory = (conversations: ConversationItem[], convId: string, page: ChatMessage[]) =>
  updateConversation(conversations, convId, ({ messages }) => {
    const shownIds = new Set(messages.map(m => m.id))

    return {
      messages: [...page.filter(m => !shownIds.has(m.id)), ...messages],
      hasOlderMessages: page.length >= HISTORY_PAGE_SIZE
    }
  })

/** Al recargar la bandeja, que solo trae el último mensaje de cada chat, conserva los historiales ya cargados. */
export const keepLoadedHistory = (
  previous: ConversationItem[],
  reloaded: ConversationItem[]
): ConversationItem[] => {
  const loadedById = new Map(previous.filter(c => c.hasOlderMessages !== undefined).map(c => [c.id, c]))

  return reloaded.map(conversation => {
    const loaded = loadedById.get(conversation.id)
    if (!loaded) return conversation

    const newMessages = conversation.messages.filter(m => !loaded.messages.some(shown => shown.id === m.id))

    return {
      ...conversation,
      messages: [...loaded.messages, ...newMessages],
      hasOlderMessages: loaded.hasOlderMessages
    }
  })
}
