// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'

// ** Hooks & Utils
import { useAuth } from 'src/hooks/useAuth'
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
import { useServiceOrderNotice } from './useServiceOrderNotice'

/**
 * Chats de IA: bandeja de WhatsApp de la línea (módulo) seleccionada.
 * Cada usuario solo ve las líneas de sus módulos; con uno solo, el selector queda fijo.
 */
const WhatsAppChatView = () => {
  const theme = useTheme()
  const { user } = useAuth()
  const { settings } = useSettings()

  const smAbove = useMediaQuery(theme.breakpoints.up('sm'))
  const mdAbove = useMediaQuery(theme.breakpoints.up('md'))
  const sidebarWidth = smAbove ? 340 : 300

  const [searchQuery, setSearchQuery] = useState<string>('')
  const [leftSidebarOpen, setLeftSidebarOpen] = useState<boolean>(false)
  const [rightSidebarOpen, setRightSidebarOpen] = useState<boolean>(false)

  const currentUser = { id: String(user?.id ?? ''), name: user?.name || 'Operador', role: user?.role || 'OPERATOR' }

  const chatModules = useChatModules()
  const { conversations, setConversations, selectedConvId, setSelectedConvId, activeConv, loadConversations, isRefreshing } =
    useConversations(chatModules.selectedModule?.area ?? null)
  const actions = useChatActions({ activeConv, setConversations, currentUser })
  const orderNotice = useServiceOrderNotice(activeConv)
  const greeting = useSupportGreeting({ activeConv, setConversations, currentUser })
  const canSendGreeting = chatModules.selectedModule?.area === 'TECHNICAL_SERVICE'

  const toggleLeftSidebar = () => setLeftSidebarOpen(!leftSidebarOpen)

  return (
    <Box
      className='app-chat'
      sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        borderRadius: 1,
        overflow: 'hidden',
        position: 'relative',
        backgroundColor: 'background.paper',
        boxShadow: settings.skin === 'bordered' ? 0 : 6,
        ...(settings.skin === 'bordered' && { border: `1px solid ${theme.palette.divider}` })
      }}
    >
      <ChatSidebarLeft
        conversations={conversations}
        selectedConvId={selectedConvId}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelectConv={setSelectedConvId}
        onRefresh={loadConversations}
        isRefreshing={isRefreshing}
        mdAbove={mdAbove}
        leftSidebarOpen={leftSidebarOpen}
        onToggleLeftSidebar={toggleLeftSidebar}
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

      <ChatMainContent
        activeConv={activeConv ?? undefined}
        currentUserName={currentUser.name}
        inputMessage={actions.inputMessage}
        onInputChange={actions.setInputMessage}
        onSendMessage={actions.handleSendMessage}
        onOpenGreeting={canSendGreeting ? greeting.openDialog : undefined}
        onTakeOver={actions.handleTakeOver}
        onReleaseToBot={actions.handleReleaseToBot}
        mdAbove={mdAbove}
        onToggleLeftSidebar={toggleLeftSidebar}
        onToggleRightSidebar={() => setRightSidebarOpen(!rightSidebarOpen)}
      />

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
