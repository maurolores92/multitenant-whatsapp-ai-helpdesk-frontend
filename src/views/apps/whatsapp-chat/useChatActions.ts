// ** React Imports
import { Dispatch, SetStateAction, useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs
import api from 'src/configs/api'

// ** Helpers & Types
import { formatChatTime, mapBackendMessage } from './conversationMapper'
import { ChatMessage, ConversationItem } from './types'

interface Params {
  activeConv: ConversationItem | null
  setConversations: Dispatch<SetStateAction<ConversationItem[]>>
  currentUser: { id: string; name: string; role: string }
}

const buildSystemMessage = (content: string): ChatMessage => ({
  id: `sys-${Date.now()}`,
  senderType: 'SYSTEM',
  senderName: 'Sistema',
  content,
  time: formatChatTime(),
  deliveryStatus: null,
  deliveryError: null
})

/**
 * Acciones del operador sobre la conversación activa (tomar, devolver a la IA, finalizar, responder).
 */
export const useChatActions = ({ activeConv, setConversations, currentUser }: Params) => {
  const [inputMessage, setInputMessage] = useState<string>('')

  const updateActive = (patch: (c: ConversationItem) => ConversationItem) => {
    if (!activeConv) return
    setConversations(prev => prev.map(c => (c.id === activeConv.id ? patch(c) : c)))
  }

  const handleTakeOver = async () => {
    if (!activeConv) return
    try {
      await api.patch(`/chat/conversations/${activeConv.id}/take-over`)
    } catch {
      toast.error('No se pudo tomar la conversación')

      return
    }
    const systemMsg = buildSystemMessage(`${currentUser.name} tomó la conversación. La IA se ha silenciado para este chat.`)
    updateActive(c => ({ ...c, status: 'AGENT_HANDLING', assignedUser: currentUser, messages: [...c.messages, systemMsg] }))
    toast.success('Has tomado el control de la conversación.')
  }

  const handleReleaseToBot = async () => {
    if (!activeConv) return
    try {
      await api.patch(`/chat/conversations/${activeConv.id}/release-to-bot`)
    } catch {
      toast.error('No se pudo devolver la conversación a la IA')

      return
    }
    const systemMsg = buildSystemMessage('La conversación fue devuelta a la IA.')
    updateActive(c => ({ ...c, status: 'BOT_HANDLING', assignedUser: null, messages: [...c.messages, systemMsg] }))
    toast('Conversación devuelta al asistente IA.')
  }

  const handleFinish = async () => {
    if (!activeConv) return
    try {
      await api.patch(`/chat/conversations/${activeConv.id}/resolve`)
    } catch {
      toast.error('No se pudo finalizar el chat')

      return
    }
    updateActive(c => ({ ...c, status: 'RESOLVED' }))
    toast.success('Chat finalizado')
  }

  const handleSendMessage = async () => {
    const text = inputMessage.trim()
    if (!text || !activeConv) return
    setInputMessage('')

    const agentMsg: ChatMessage = {
      id: `agent-${Date.now()}`,
      senderType: 'AGENT',
      senderName: currentUser.name,
      content: text,
      time: formatChatTime(),
      deliveryStatus: null,
      deliveryError: null
    }
    updateActive(c => ({
      ...c,
      status: 'AGENT_HANDLING',
      assignedUser: currentUser,
      messages: [...c.messages, agentMsg],
      lastMessageTime: agentMsg.time,
      lastMessagePreview: text
    }))

    try {
      const res = await api.post(`/chat/conversations/${activeConv.id}/messages`, { content: text })
      const saved = mapBackendMessage(res.data, activeConv.customer.name)

      // El id real permite que lleguen los tildes de WhatsApp (entregado / leído) a este mensaje
      updateActive(c => ({ ...c, messages: c.messages.map(m => (m.id === agentMsg.id ? saved : m)) }))
    } catch {
      toast.error('Error al enviar mensaje al servidor')
    }
  }

  return { inputMessage, setInputMessage, handleTakeOver, handleReleaseToBot, handleFinish, handleSendMessage }
}
