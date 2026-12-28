// ** Types
import { ConversationItem } from './types'

/**
 * Quién atiende un chat tomado. Sin usuario asignado, la respuesta salió desde la app WhatsApp Business del
 * celular: nunca se muestra el nombre de quien solo está mirando el chat.
 */
export const describeChatHandler = (assignedUser: ConversationItem['assignedUser']): string =>
  assignedUser?.name || 'WhatsApp Business (celular)'

export type ChatHandlerKind = 'me' | 'other-user' | 'business-app'

/** Si el chat tomado lo atiende quien lo está mirando, otro usuario o se respondió desde el celular. */
export const resolveChatHandlerKind = (
  assignedUser: ConversationItem['assignedUser'],
  currentUserName: string
): ChatHandlerKind => {
  if (!assignedUser) return 'business-app'

  return assignedUser.name === currentUserName ? 'me' : 'other-user'
}
