// ** React Imports
import { useContext, useEffect } from 'react'

// ** Next Import
import { useRouter } from 'next/router'

// ** Components
import Spinner from 'src/@core/components/spinner'
import { AbilityContext } from 'src/layouts/components/acl/Can'

/** Chats de cada módulo, en orden de preferencia. */
const CHAT_PAGES = [
  { subject: 'technical-chat', path: '/chat/technical' },
  { subject: 'accounting-chat', path: '/chat/accounting' },
  { subject: 'collections-chat', path: '/chat/collections' }
]

/**
 * Acceso general a los chats (links anteriores a la separación): lleva al chat del primer módulo
 * habilitado según los permisos, conservando la conversación abierta (?chat=).
 */
const ChatRedirectPage = () => {
  const router = useRouter()
  const ability = useContext(AbilityContext)

  useEffect(() => {
    if (!router.isReady) return
    const pathname = CHAT_PAGES.find(page => ability?.can('read', page.subject))?.path ?? '/chat/technical'
    void router.replace({ pathname, query: router.query })
  }, [ability, router])

  return <Spinner />
}

ChatRedirectPage.acl = {
  action: 'read',
  subject: 'chat'
}

export default ChatRedirectPage
