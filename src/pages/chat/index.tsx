// ** React Imports
import { useContext, useEffect } from 'react'

// ** Next Import
import { useRouter } from 'next/router'

// ** Components
import Spinner from 'src/@core/components/spinner'
import { AbilityContext } from 'src/layouts/components/acl/Can'

/**
 * Acceso general a los chats (links anteriores a la separación): lleva a Chat Técnica o a Chat Contadores
 * según los permisos, conservando la conversación abierta (?chat=).
 */
const ChatRedirectPage = () => {
  const router = useRouter()
  const ability = useContext(AbilityContext)

  useEffect(() => {
    if (!router.isReady) return
    const pathname = ability?.can('read', 'technical-chat') ? '/chat/technical' : '/chat/accounting'
    void router.replace({ pathname, query: router.query })
  }, [ability, router])

  return <Spinner />
}

ChatRedirectPage.acl = {
  action: 'read',
  subject: 'chat'
}

export default ChatRedirectPage
