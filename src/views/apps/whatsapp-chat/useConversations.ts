// ** React Imports
import { useEffect, useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Hooks & Configs
import api from 'src/configs/api'
import { AppArea } from 'src/configs/userAccess'
import { useSocket } from 'src/hooks/useSocket'
import { useRemoteData } from 'src/hooks/useRemoteData'

// ** Helpers & Types
import { applyMessageStatus, mapBackendMessage, mapConversation } from './conversationMapper'
import { ConversationItem, MessageStatusEvent } from './types'

const NO_CONVERSATIONS: ConversationItem[] = []

const fetchConversations = async (area: AppArea): Promise<ConversationItem[]> => {
  try {
    const res = await api.get(`/chat/conversations?area=${area}`)

    return (Array.isArray(res.data) ? res.data : []).map(mapConversation)
  } catch {
    toast.error('No se pudieron cargar las conversaciones')

    return []
  }
}

/**
 * Conversaciones reales de la línea (área) seleccionada. Sin módulo o sin chats, la lista queda vacía.
 */
export const useConversations = (area: AppArea | null) => {
  const [loadedConversations, setConversations] = useState<ConversationItem[]>([])
  const [loadedSelectedConvId, setSelectedConvId] = useState<string>('')

  const applyConversations = (list: ConversationItem[]) => {
    setConversations(list)
    setSelectedConvId(prev => (list.some(item => item.id === prev) ? prev : list[0]?.id || ''))
  }

  const { isLoading: isRefreshing, reload: loadConversations } = useRemoteData(
    area,
    () => fetchConversations(area as AppArea),
    applyConversations
  )

  // Sin área (sin módulo) no hay bandeja
  const conversations = area ? loadedConversations : NO_CONVERSATIONS
  const selectedConvId = area ? loadedSelectedConvId : ''

  // Lectura compartida: el resto del equipo ve quién leyó el chat (llega por socket)
  const markAsRead = (convId: string) => {
    api.patch(`/chat/conversations/${convId}/read`).catch(() => undefined)
  }

  /** Apertura explícita de un chat desde la bandeja: lo marca como leído. */
  const openConversation = (convId: string) => {
    setSelectedConvId(convId)
    markAsRead(convId)
  }

  // Historial completo de la conversación seleccionada
  useEffect(() => {
    if (!selectedConvId) return

    api
      .get(`/chat/conversations/${selectedConvId}/messages`)
      .then(res => {
        const msgs = Array.isArray(res.data) ? res.data : []
        setConversations(prev =>
          prev.map(c =>
            c.id === selectedConvId ? { ...c, messages: msgs.map(m => mapBackendMessage(m, c.customer.name)) } : c
          )
        )
      })
      .catch(() => toast.error('No se pudo cargar el historial de la conversación'))
  }, [selectedConvId])

  useSocket({
    onNewMessage: data => {
      if (!data?.conversationId || !data?.message) return
      if (!conversations.some(c => c.id === data.conversationId)) {
        // Conversación nueva (o de otra línea): se recarga la bandeja filtrada por área
        loadConversations()

        return
      }
      const mappedMsg = mapBackendMessage(data.message, data.customer?.name || 'Cliente')
      const isCustomerMsg = mappedMsg.senderType === 'CUSTOMER'

      // Si el operador tiene el chat abierto y a la vista, el mensaje ya queda leído
      const readNow = isCustomerMsg && data.conversationId === selectedConvId && document.visibilityState === 'visible'
      if (readNow) markAsRead(data.conversationId)

      setConversations(prev =>
        prev.map(c => {
          if (c.id !== data.conversationId) return c
          if (c.messages.some(m => m.id === mappedMsg.id)) return c

          return {
            ...c,
            messages: [...c.messages, mappedMsg],
            lastMessageTime: mappedMsg.time,
            lastMessagePreview: mappedMsg.content,
            messageCount: c.messageCount + 1,
            unreadCount: isCustomerMsg && !readNow ? c.unreadCount + 1 : c.unreadCount
          }
        })
      )
    },
    onMessageStatus: (data: MessageStatusEvent) => {
      if (!data?.conversationId || !data?.messageId) return
      setConversations(prev => applyMessageStatus(prev, data))
    },
    onConversationUpdated: data => {
      if (!data?.conversationId) return
      setConversations(prev =>
        prev.map(c =>
          c.id === data.conversationId
            ? {
                ...c,
                status: data.status || c.status,
                ...(data.lastReadBy !== undefined && { lastReadBy: data.lastReadBy }),
                ...(typeof data.unreadCount === 'number' && { unreadCount: data.unreadCount })
              }
            : c
        )
      )
    }
  })

  return {
    conversations,
    setConversations,
    selectedConvId,
    setSelectedConvId,
    openConversation,
    activeConv: conversations.find(c => c.id === selectedConvId) || null,
    loadConversations,
    isRefreshing
  }
}
