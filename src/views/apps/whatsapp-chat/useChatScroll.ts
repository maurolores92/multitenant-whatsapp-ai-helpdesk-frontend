// ** React Imports
import { useLayoutEffect, useRef } from 'react'

// ** Types
import { ConversationItem } from './types'

interface Snapshot {
  convId?: string
  firstId?: string
  lastId?: string
  isHistoryLoaded: boolean
  scrollHeight: number
}

/**
 * Scroll del chat: baja al último mensaje al abrirlo o cuando llega uno nuevo, y mantiene la posición de lectura
 * cuando se agregan mensajes anteriores arriba.
 */
export const useChatScroll = (conversation: ConversationItem | undefined) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const previous = useRef<Snapshot | null>(null)

  const convId = conversation?.id
  const firstId = conversation?.messages[0]?.id
  const lastId = conversation?.messages.at(-1)?.id
  const isHistoryLoaded = conversation?.hasOlderMessages !== undefined

  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return

    const before = previous.current
    const isSameView =
      before?.convId === convId && before?.lastId === lastId && before?.isHistoryLoaded === isHistoryLoaded

    if (!isSameView) container.scrollTop = container.scrollHeight
    else if (before?.firstId !== firstId) container.scrollTop += container.scrollHeight - before.scrollHeight

    previous.current = { convId, firstId, lastId, isHistoryLoaded, scrollHeight: container.scrollHeight }
  }, [convId, firstId, lastId, isHistoryLoaded])

  return containerRef
}
