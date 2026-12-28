// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomAvatar from 'src/@core/components/mui/avatar'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Types
import { ConversationItem } from './types'
import { useChatScroll } from './useChatScroll'
import ChatStatusAlert from './ChatStatusAlert'
import ChatMessageBubble from './ChatMessageBubble'
import ChatConversationHeader from './ChatConversationHeader'

interface Props {
  activeConv: ConversationItem | undefined
  currentUserName: string
  inputMessage: string
  onInputChange: (val: string) => void
  onSendMessage: () => void

  /** Solo Soporte Técnico: saludo por plantilla para retomar un chat con más de 24 h sin respuesta. */
  onOpenGreeting?: () => void
  onTakeOver: () => void
  onReleaseToBot: () => void
  onFinish: () => void

  /** Carga la página anterior del historial. */
  onLoadOlder: () => void
  isLoadingOlder: boolean

  /** Celular: el chat ocupa toda la pantalla con controles más compactos. */
  compact: boolean

  /** Celular: vuelve a la bandeja. */
  onBack?: () => void
  onToggleRightSidebar: () => void

  /** Solo Soporte Técnico: la IA relee el chat y propone el ticket que faltó. */
  onEvaluateWithAi?: () => void
}

const ChatMainContent = (props: Props) => {
  const {
    activeConv,
    currentUserName,
    inputMessage,
    onInputChange,
    onSendMessage,
    onOpenGreeting,
    onTakeOver,
    onReleaseToBot,
    onFinish,
    onLoadOlder,
    isLoadingOlder,
    compact,
    onBack,
    onToggleRightSidebar,
    onEvaluateWithAi
  } = props

  const messagesRef = useChatScroll(activeConv)
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null)

  if (!activeConv) {
    return (
      <Box
        sx={{
          flexGrow: 1,
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          flexDirection: 'column',
          justifyContent: 'center',
          backgroundColor: 'action.hover'
        }}
      >
        <CustomAvatar skin='light' color='primary' sx={{ width: 96, height: 96, mb: 4 }}>
          <Icon icon='tabler:brand-whatsapp' fontSize='3rem' />
        </CustomAvatar>
        <Typography variant='h5' sx={{ mb: 1 }}>
          Selecciona una conversación
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
          Elige un chat de WhatsApp para visualizar el historial y responder en vivo.
        </Typography>
      </Box>
    )
  }

  const messageInput = (
    <CustomTextField
      fullWidth
      value={inputMessage}
      onChange={e => onInputChange(e.target.value)}
      onKeyDown={e => e.key === 'Enter' && onSendMessage()}
      placeholder={
        compact
          ? 'Escribe un mensaje...'
          : activeConv.status === 'BOT_HANDLING'
          ? 'Escribe para intervenir y responder como operador humano...'
          : 'Escribe tu respuesta técnica oficial por WhatsApp...'
      }
    />
  )

  return (
    <Box
      sx={{
        width: 0,
        flexGrow: 1,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'action.hover'
      }}
    >
      <ChatConversationHeader
        conversation={activeConv}
        compact={compact}
        onBack={onBack}
        onTakeOver={onTakeOver}
        onReleaseToBot={onReleaseToBot}
        onFinish={onFinish}
        onToggleRightSidebar={onToggleRightSidebar}
        onEvaluateWithAi={onEvaluateWithAi}
      />

      {/* Messages Area */}
      <Box ref={messagesRef} sx={{ flex: 1, p: compact ? 3 : 4, overflowY: 'auto' }}>
        <Stack spacing={2.5}>
          {activeConv.hasOlderMessages && (
            <Button
              size='small'
              variant='tonal'
              color='secondary'
              onClick={onLoadOlder}
              disabled={isLoadingOlder}
              sx={{ alignSelf: 'center' }}
            >
              {isLoadingOlder ? 'Cargando...' : 'Ver anteriores'}
            </Button>
          )}
          {activeConv.messages.map(msg => (
            <ChatMessageBubble key={msg.id} message={msg} onPreviewImage={setPreviewImageUrl} />
          ))}
        </Stack>
      </Box>

      {/* Input Area */}
      <Box
        sx={{
          p: compact ? 2.5 : 3,
          backgroundColor: 'background.paper',
          borderTop: theme => `1px solid ${theme.palette.divider}`
        }}
      >
        <ChatStatusAlert
          status={activeConv.status}
          assignedUser={activeConv.assignedUser}
          isVip={activeConv.isVip}
          currentUserName={currentUserName}
          compact={compact}
        />

        {compact ? (

          // Celular: el campo ocupa todo el ancho y las acciones van debajo
          <Stack spacing={1.5}>
            {messageInput}
            <Stack direction='row' spacing={1.5} sx={{ justifyContent: 'flex-end' }}>
              {onOpenGreeting && (
                <Button
                  variant='tonal'
                  color='secondary'
                  onClick={onOpenGreeting}
                  title='Para retomar el contacto si el cliente no escribió en las últimas 24 h'
                  startIcon={<Icon icon='tabler:hand-stop' />}
                  sx={{ flex: 1 }}
                >
                  Saludar
                </Button>
              )}
              <Button
                variant='contained'
                color='success'
                onClick={onSendMessage}
                endIcon={<Icon icon='tabler:send' />}
                sx={{ flex: 1 }}
              >
                Enviar
              </Button>
            </Stack>
          </Stack>
        ) : (
          <Stack direction='row' spacing={2} sx={{ alignItems: 'center' }}>
            {messageInput}
            {onOpenGreeting && (
              <Button
                variant='tonal'
                color='secondary'
                onClick={onOpenGreeting}
                title='Para retomar el contacto si el cliente no escribió en las últimas 24 h'
                sx={{ px: 4, py: 2, flexShrink: 0 }}
              >
                Saludar
              </Button>
            )}
            <Button
              variant='contained'
              color='success'
              onClick={onSendMessage}
              endIcon={<Icon icon='tabler:send' />}
              sx={{ px: 5, py: 2, flexShrink: 0 }}
            >
              Enviar
            </Button>
          </Stack>
        )}
      </Box>

      <Dialog open={Boolean(previewImageUrl)} onClose={() => setPreviewImageUrl(null)} maxWidth='md'>
        <DialogContent sx={{ p: 2, position: 'relative' }}>
          <IconButton
            size='small'
            onClick={() => setPreviewImageUrl(null)}
            sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'background.paper' }}
          >
            <Icon icon='tabler:x' />
          </IconButton>
          {previewImageUrl && (
            <Box
              component='img'
              src={previewImageUrl}
              alt='Vista ampliada'
              sx={{ maxWidth: '100%', maxHeight: '80vh', display: 'block', borderRadius: 1 }}
            />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  )
}

export default ChatMainContent
