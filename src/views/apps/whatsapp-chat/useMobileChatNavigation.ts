// ** React Imports
import { useEffect, useRef } from 'react'

// ** Next Import
import { useRouter } from 'next/router'

const CHAT_QUERY_KEY = 'chat'

interface Params {
  isMobile: boolean
  conversationIds: string[]
  selectedConvId: string
  onOpenConversation: (convId: string) => void
  onSyncSelection: (convId: string) => void
}

/**
 * Navegación tipo app de mensajería en el celular: primero la bandeja, al tocar un chat se ve solo el chat
 * y "Volver" regresa a la bandeja. El chat abierto vive en la URL (`?chat=<id>`), así el botón atrás
 * del teléfono también vuelve a la lista.
 */
export const useMobileChatNavigation = ({
  isMobile,
  conversationIds,
  selectedConvId,
  onOpenConversation,
  onSyncSelection
}: Params) => {
  const router = useRouter()
  const chatInUrl = typeof router.query[CHAT_QUERY_KEY] === 'string' ? (router.query[CHAT_QUERY_KEY] as string) : ''

  // Si el chat se abrió desde la bandeja, "Volver" deshace ese paso del historial
  const pushedFromList = useRef(false)

  const withoutChatQuery = () => {
    const query = { ...router.query }
    delete query[CHAT_QUERY_KEY]

    return { pathname: router.pathname, query }
  }

  // El chat de la URL (recarga, botón adelante, link desde un ticket) pasa a ser el seleccionado.
  // En escritorio la URL no sigue al chat abierto: se limpia, si no volvería a forzar ese chat.
  const urlChatExists = Boolean(chatInUrl) && conversationIds.includes(chatInUrl)
  useEffect(() => {
    if (!urlChatExists) return
    if (chatInUrl !== selectedConvId) onSyncSelection(chatInUrl)
    if (!isMobile) {
      const query = { ...router.query }
      delete query[CHAT_QUERY_KEY]
      void router.replace({ pathname: router.pathname, query }, undefined, { shallow: true })
    }
  }, [urlChatExists, chatInUrl, selectedConvId, onSyncSelection, isMobile, router])

  const openChat = (convId: string) => {
    onOpenConversation(convId)
    if (!isMobile) return

    pushedFromList.current = true
    router.push({ pathname: router.pathname, query: { ...router.query, [CHAT_QUERY_KEY]: convId } }, undefined, {
      shallow: true
    })
  }

  const backToList = () => {
    if (pushedFromList.current) {
      pushedFromList.current = false
      router.back()
    } else {
      router.replace(withoutChatQuery(), undefined, { shallow: true })
    }
  }

  return {
    // En el celular se ve la bandeja o el chat, nunca ambos
    showChat: isMobile ? urlChatExists : true,
    showList: isMobile ? !urlChatExists : true,
    openChat,
    backToList
  }
}
