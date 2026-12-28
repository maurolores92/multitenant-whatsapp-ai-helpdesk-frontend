// ** React Imports
import { useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'

// ** Helpers & Types
import { ChatEvaluationPreview, ChatEvaluationResult, describeEvaluationResult } from './chatAiEvaluation'
import { ConversationItem } from './types'

/**
 * "Evaluar chat con IA": la IA relee el chat y propone el ticket que faltó. Nada se le envía al cliente y el
 * ticket se crea solo si el operador confirma.
 */
export const useChatAiEvaluation = (activeConv: ConversationItem | null) => {
  const [open, setOpen] = useState(false)
  const [isEvaluating, setIsEvaluating] = useState(false)
  const [isConfirming, setIsConfirming] = useState(false)
  const [preview, setPreview] = useState<ChatEvaluationPreview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const conversationId = activeConv?.id

  const evaluate = async () => {
    if (!conversationId) return
    setOpen(true)
    setPreview(null)
    setError(null)
    setIsEvaluating(true)
    try {
      const res = await api.post<ChatEvaluationPreview>(`/chat/conversations/${conversationId}/ai-evaluation`)
      setPreview(res.data)
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo evaluar el chat con la IA'))
    } finally {
      setIsEvaluating(false)
    }
  }

  const confirm = async () => {
    if (!conversationId || !preview?.evaluationId) return
    setIsConfirming(true)
    try {
      const res = await api.post<ChatEvaluationResult>(
        `/chat/conversations/${conversationId}/ai-evaluation/${preview.evaluationId}/confirm`
      )
      toast.success(describeEvaluationResult(preview.action, res.data))
      setOpen(false)
    } catch (err) {
      toast.error(getErrorMessage(err, 'No se pudo crear el ticket'))
    } finally {
      setIsConfirming(false)
    }
  }

  return { open, isEvaluating, isConfirming, preview, error, evaluate, confirm, close: () => setOpen(false) }
}

export type ChatAiEvaluationState = ReturnType<typeof useChatAiEvaluation>
