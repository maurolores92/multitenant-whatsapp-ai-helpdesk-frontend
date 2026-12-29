// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'

// ** Hooks & Utils
import { useAuth } from 'src/hooks/useAuth'
import { AppArea } from 'src/configs/userAccess'
import { useSettings } from 'src/@core/hooks/useSettings'
import { getInitials } from 'src/@core/utils/get-initials'

// ** Subcomponents & Hooks
import ChatSidebarLeft from './ChatSidebarLeft'
import ChatMainContent from './ChatMainContent'
import ChatDetailsSidebar from './ChatDetailsSidebar'
import ChatModuleSelector from './ChatModuleSelector'
import { ServiceOrderDialog } from './ChatModals'
import { useChatModules } from './useChatModules'
import { useConversations } from './useConversations'
import { useChatActions } from './useChatActions'
import { useSupportGreeting } from './useSupportGreeting'
import SupportGreetingDialog from './SupportGreetingDialog'
import ChatAiEvaluationDialog from './ChatAiEvaluationDialog'
import { useChatAiEvaluation } from './useChatAiEvaluation'
import { useServiceOrderNotice } from './useServiceOrderNotice'
import { useMobileChatNavigation } from './useMobileChatNavigation'

/** Módulo del chat: Chat Técnica (TECHNICAL_SERVICE), Chat Contadores (ACCOUNTING) o Chat Cobranzas (COLLECTIONS) */
interface Props {
  area: AppArea
}

/**
 * Bandeja de WhatsApp de un módulo (Chat Técnica o Chat Contadores).
 * Si el módulo tiene más de una línea se elige cuál; con una sola, el selector queda fijo.
 */
const WhatsAppChatView = ({ area }: Props) => {
  const theme = useTheme()
  const { user } = useAuth()
  const { settings } = useSettings()

  const smAbove = useMediaQuery(theme.breakpoints.up('sm'))
  const mdAbove = useMediaQuery(theme.breakpoints.up('md'))
  const sidebarWidth = smAbove ? 340 : 300

  const [searchQuery, setSearchQuery] = useState<string>('')
  const [rightSidebarOpen, setRightSidebarOpen] = useState<boolean>(false)

  const currentUser = { id: String(user?.id ?? ''), name: user?.name || 'Operador', role: user?.role || 'OPERATOR' }

  const chatModules = useChatModules(area)
  const {
    conversations,
    setConversations,
    selectedConvId,
    setSelectedConvId,
    openConversation,
    activeConv,
    loadConversations,
    isRefreshing,
    isLoadingOlder,
    loadOlderMessages
  } = useConversations(chatModules.selectedModule?.area ?? null)
  const mobileNav = useMobileChatNavigation({
    isMobile: !mdAbove,
    conversationIds: conversations.map(c => c.id),
    selectedConvId,
    onOpenConversation: openConversation,
    onSyncSelection: setSelectedConvId
  })
  const actions = useChatActions({ activeConv, setConversations, currentUser })
  const orderNotice = useServiceOrderNotice(activeConv)
  const greeting = useSupportGreeting({ activeConv, setConversations, currentUser })
  const canSendGreeting = chatModules.selectedModule?.area === 'TECHNICAL_SERVICE'
  const aiEvaluation = useChatAiEvaluation(activeConv)

  // Solo el superadministrador: no es un permiso que se pueda asignar a otro usuario
  const canEvaluateWithAi = canSendGreeting && user?.role === 'SUPER_ADMIN'

  return (
    <Box
      className='app-chat'
      sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        overflow: 'hidden',
        position: 'relative',
        backgroundColor: 'background.paper',
        ...(mdAbove
          ? {
              borderRadius: 1,
              boxShadow: settings.skin === 'bordered' ? 0 : 6,
              ...(settings.skin === 'bordered' && { border: `1px solid ${theme.palette.divider}` })
            }
          : { borderTop: `1px solid ${theme.palette.divider}` })
      }}
    >
      {mobileNav.showList && (
      <ChatSidebarLeft
        conversations={conversations}
        selectedConvId={selectedConvId}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelectConv={mobileNav.openChat}
        onRefresh={loadConversations}
        isRefreshing={isRefreshing}
        fullWidth={!mdAbove}
        sidebarWidth={sidebarWidth}
        operatorName={currentUser.name}
        operatorInitials={getInitials(currentUser.name)}
        moduleSelector={
          <ChatModuleSelector
            modules={chatModules.modules}
            selectedModule={chatModules.selectedModule}
            isLocked={chatModules.isLocked}
            isLoading={chatModules.isLoading}
            onSelect={chatModules.selectModule}
          />
        }
      />
      )}

      {mobileNav.showChat && (
      <ChatMainContent
        activeConv={activeConv ?? undefined}
        currentUserName={currentUser.name}
        inputMessage={actions.inputMessage}
        onInputChange={actions.setInputMessage}
        onSendMessage={actions.handleSendMessage}
        onOpenGreeting={canSendGreeting ? greeting.openDialog : undefined}
        onTakeOver={actions.handleTakeOver}
        onReleaseToBot={actions.handleReleaseToBot}
        onFinish={actions.handleFinish}
        onLoadOlder={loadOlderMessages}
        isLoadingOlder={isLoadingOlder}
        compact={!mdAbove}
        onBack={mdAbove ? undefined : mobileNav.backToList}
        onToggleRightSidebar={() => setRightSidebarOpen(!rightSidebarOpen)}
        onEvaluateWithAi={canEvaluateWithAi ? aiEvaluation.evaluate : undefined}
      />
      )}

      <ChatDetailsSidebar
        activeConv={activeConv ?? undefined}
        open={rightSidebarOpen}
        sidebarWidth={sidebarWidth}
        onClose={() => setRightSidebarOpen(false)}
        onOpenOrderModal={orderNotice.openDialog}
      />

      <SupportGreetingDialog
        open={greeting.open}
        customerName={activeConv?.customer.name ?? ''}
        isSending={greeting.isSending}
        onClose={greeting.close}
        onSubmit={greeting.submit}
      />

      <ChatAiEvaluationDialog evaluation={aiEvaluation} customerName={activeConv?.customer.name ?? ''} />

      <ServiceOrderDialog
        open={orderNotice.open}
        onClose={orderNotice.close}
        serviceOrderInput={orderNotice.serviceOrderInput}
        whatsappMessageInput={orderNotice.whatsappMessageInput}
        isSendingOrder={orderNotice.isSendingOrder}
        onOrderChange={orderNotice.changeOrder}
        onMessageChange={orderNotice.setWhatsappMessageInput}
        onSubmit={orderNotice.submit}
      />
    </Box>
  )
}

export default WhatsAppChatView
