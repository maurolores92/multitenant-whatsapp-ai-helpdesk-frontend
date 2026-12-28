// ** Utils
import { getInitials } from 'src/@core/utils/get-initials'

// ** Types
import { ChatMessage, ConversationItem, MessageStatusEvent } from './types'

const SENDER_LABELS: Record<string, string> = {
  BOT: 'Asistente IA Oficial',
  SYSTEM: 'Sistema'
}

export const formatChatTime = (value?: string | Date) =>
  new Date(value || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

const resolveSenderName = (m: any, fallbackCustomerName: string) => {
  if (SENDER_LABELS[m.senderType]) return SENDER_LABELS[m.senderType]
  if (m.senderType === 'AGENT') return m.senderUser?.name || 'WhatsApp Business (Celular)'

  return fallbackCustomerName
}

export const mapBackendMessage = (m: any, fallbackCustomerName = 'Cliente'): ChatMessage => ({
  id: m.id,
  senderType: m.senderType,
  senderName: resolveSenderName(m, fallbackCustomerName),
  content: m.content,
  mediaUrl: m.mediaUrl || null,
  mediaType: m.mediaType || null,
  time: formatChatTime(m.createdAt),
  deliveryStatus: m.deliveryStatus || null,
  deliveryError: m.deliveryError || null
})

export const mapConversation = (c: any): ConversationItem => {
  const customerName = c.customer?.name || 'Cliente WhatsApp'
  const lastMsg = c.messages?.[0]
  const latestTicket = c.tickets?.[0]

  return {
    id: c.id,
    customer: {
      id: c.customer?.id,
      name: customerName,
      company: c.customer?.companyName || c.customer?.company || customerName,
      phone: c.customer?.phone || '',
      address: c.customer?.address || '—',
      initials: getInitials(customerName)
    },
    status: c.status,
    isVip: Boolean(c.isVip),
    assignedUser: c.assignedUser || null,
    ticket: latestTicket
      ? {
          id: latestTicket.id,
          title: latestTicket.title,
          serviceType: latestTicket.serviceType,
          priority: latestTicket.priority,
          serviceOrderNumber: latestTicket.serviceOrderNumber,
          aiDiagnostic: latestTicket.aiDiagnostic || ''
        }
      : null,
    equipments: (c.customer?.equipments || []).map((eq: any) => ({
      id: eq.id,
      name: eq.name,
      brandModel: `${eq.brand || ''} ${eq.model || ''}`.trim() || '—',
      serialNumber: eq.serialNumber || '—',
      status: eq.status || 'OPERATIONAL'
    })),
    messages: lastMsg ? [mapBackendMessage(lastMsg, customerName)] : [],
    lastMessageTime: formatChatTime(c.lastMessageAt || c.updatedAt),
    lastMessagePreview: lastMsg?.content || 'Sin mensajes recientes',
    messageCount: c._count?.messages ?? (lastMsg ? 1 : 0),
    unreadCount: c.unreadCount ?? 0,
    lastReadBy: c.lastReadBy || null
  }
}

/** Actualiza los tildes de un mensaje cuando WhatsApp informa un nuevo estado de entrega. */
export const applyMessageStatus = (conversations: ConversationItem[], event: MessageStatusEvent): ConversationItem[] =>
  conversations.map(c =>
    c.id !== event.conversationId
      ? c
      : {
          ...c,
          messages: c.messages.map(m =>
            m.id === event.messageId
              ? { ...m, deliveryStatus: event.deliveryStatus, deliveryError: event.deliveryError }
              : m
          )
        }
  )
