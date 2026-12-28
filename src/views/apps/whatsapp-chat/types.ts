/** Estado de entrega que informa WhatsApp para los mensajes que enviamos (tildes). */
export type MessageDeliveryStatus = 'SENT' | 'DELIVERED' | 'READ' | 'FAILED'

export interface ChatMessage {
  id: string
  senderType: 'CUSTOMER' | 'BOT' | 'AGENT' | 'SYSTEM'
  senderName: string
  content: string
  mediaUrl?: string | null
  mediaType?: string | null
  time: string
  deliveryStatus: MessageDeliveryStatus | null
  deliveryError: string | null
}

export interface MessageStatusEvent {
  conversationId: string
  messageId: string
  deliveryStatus: MessageDeliveryStatus
  deliveryError: string | null
}

export interface TicketInfo {
  id: string
  title: string
  serviceType: 'ONSITE_PHYSICAL' | 'REMOTE_WHATSAPP'
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
  serviceOrderNumber?: string
  aiDiagnostic: string
}

export interface EquipmentInfo {
  id?: string
  name: string
  brandModel: string
  serialNumber: string
  lastMaintenance?: string
  status: 'OPERATIONAL' | 'IN_INCIDENCE'
}

export interface ConversationItem {
  id: string
  customer: {
    id?: string
    name: string
    company: string
    phone: string
    address: string
    initials: string
  }
  status: 'BOT_HANDLING' | 'WAITING_AGENT' | 'AGENT_HANDLING' | 'RESOLVED'

  /** Cliente VIP de Soporte Técnico: la IA nunca le responde, lo atiende siempre una persona. */
  isVip: boolean
  assignedUser: {
    id: string
    name: string
    role: string
  } | null
  ticket: TicketInfo | null
  equipments: EquipmentInfo[]
  messages: ChatMessage[]

  /** Si quedan mensajes anteriores sin mostrar. Sin definir hasta que se carga el historial del chat. */
  hasOlderMessages?: boolean
  lastMessageTime: string
  lastMessagePreview: string

  /** Total de mensajes de la conversación (indicador de complejidad del chat). */
  messageCount: number

  /** Mensajes del cliente posteriores a la última lectura de cualquier operador. */
  unreadCount: number

  /** Último operador que abrió y leyó el chat. */
  lastReadBy: { id: string; name: string } | null
}
