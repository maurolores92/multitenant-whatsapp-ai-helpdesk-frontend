// ** React Imports
import { Dispatch, SetStateAction, useEffect, useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs
import api from 'src/configs/api'

// ** Helpers & Types
import { mapBackendMessage } from './conversationMapper'
import { applyLatestHistory, prependOlderHistory } from './conversationHistory'
import { ConversationItem } from './types'

interface Params {
  selectedConvId: string
  activeConv: ConversationItem | null
  setConversations: Dispatch<SetStateAction<ConversationItem[]>>
}

const fetchMessages = async (convId: string, before?: string) => {
  const res = await api.get(`/chat/conversations/${convId}/messages`, { params: before ? { before } : {} })

  return Array.isArray(res.data) ? res.data : []
}

/** Historial del chat abierto: carga los últimos mensajes al seleccionarlo y los anteriores a pedido. */
export const useConversationHistory = ({ selectedConvId, activeConv, setConversations }: Params) => {
  const [isLoadingOlder, setIsLoadingOlder] = useState(false)

  useEffect(() => {
    if (!selectedConvId) return

    fetchMessages(selectedConvId)
      .then(rows =>
        setConversations(prev => {
          const customerName = prev.find(c => c.id === selectedConvId)?.customer.name

          return applyLatestHistory(
            prev,
            selectedConvId,
            rows.map(m => mapBackendMessage(m, customerName))
          )
        })
      )
      .catch(() => toast.error('No se pudo cargar el historial de la conversación'))
  }, [selectedConvId, setConversations])

  const loadOlderMessages = async () => {
    // Los avisos "Sistema" que agrega la pantalla no existen en el servidor
    const oldest = activeConv?.messages.find(m => !m.id.startsWith('sys-') && !m.id.startsWith('agent-'))
    if (!activeConv || !oldest || isLoadingOlder) return

    setIsLoadingOlder(true)
    try {
      const rows = await fetchMessages(activeConv.id, oldest.id)
      setConversations(prev =>
        prependOlderHistory(
          prev,
          activeConv.id,
          rows.map(m => mapBackendMessage(m, activeConv.customer.name))
        )
      )
    } catch {
      toast.error('No se pudieron cargar los mensajes anteriores')
    } finally {
      setIsLoadingOlder(false)
    }
  }

  return { isLoadingOlder, loadOlderMessages }
}
