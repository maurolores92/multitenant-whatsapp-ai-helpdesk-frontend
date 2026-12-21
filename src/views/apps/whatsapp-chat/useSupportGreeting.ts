// ** React Imports
import { Dispatch, SetStateAction, useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs
import api from 'src/configs/api'

// ** Helpers & Types
import { mapBackendMessage } from './conversationMapper'
import { ConversationItem } from './types'

interface Params {
  activeConv: ConversationItem | null
  setConversations: Dispatch<SetStateAction<ConversationItem[]>>
  currentUser: { id: string; name: string; role: string }
}

/**
 * Saludo por plantilla de Soporte Técnico: retoma el contacto y queda a la espera de la respuesta del cliente.
 */
export const useSupportGreeting = ({ activeConv, setConversations, currentUser }: Params) => {
  const [open, setOpen] = useState<boolean>(false)
  const [isSending, setIsSending] = useState<boolean>(false)

  const submit = async () => {
    if (!activeConv) return
    setIsSending(true)
    try {
      const res = await api.post(`/chat/conversations/${activeConv.id}/greeting`)
      const saved = mapBackendMessage(res.data, activeConv.customer.name)

      // El mismo mensaje también llega por socket: se agrega una sola vez
      setConversations(prev =>
        prev.map(c =>
          c.id === activeConv.id
            ? {
                ...c,
                status: 'AGENT_HANDLING',
                assignedUser: c.assignedUser ?? currentUser,
                messages: c.messages.some(m => m.id === saved.id) ? c.messages : [...c.messages, saved],
                lastMessageTime: saved.time,
                lastMessagePreview: saved.content
              }
            : c
        )
      )
      setOpen(false)
      toast.success('Saludo enviado. Cuando el cliente responda vas a poder escribirle.')
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'No se pudo enviar el saludo')
    } finally {
      setIsSending(false)
    }
  }

  return { open, isSending, openDialog: () => setOpen(true), close: () => setOpen(false), submit }
}
