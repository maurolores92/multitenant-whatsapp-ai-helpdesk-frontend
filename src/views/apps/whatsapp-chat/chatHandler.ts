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

export interface ConversationChip {
  label: string
  color: 'secondary' | 'info' | 'warning' | 'success' | 'primary'
}

/** Chip de estado de un chat en la bandeja. Un Cliente VIP lo muestra siempre: a él la IA no le responde. */
export const describeConversationChip = (
  conv: Pick<ConversationItem, 'status' | 'isVip' | 'assignedUser'>
): ConversationChip => {
  if (conv.status === 'RESOLVED') return { label: 'Finalizado', color: 'secondary' }
  if (conv.isVip) return { label: 'Cliente VIP', color: 'primary' }
  if (conv.status === 'BOT_HANDLING') return { label: 'IA Activa', color: 'info' }
  if (conv.status === 'WAITING_AGENT') return { label: 'Requiere Técnico', color: 'warning' }

  return {
    label: conv.assignedUser ? `Atiende: ${conv.assignedUser.name.split(' ')[0]}` : 'WhatsApp Business',
    color: 'success'
  }
}
