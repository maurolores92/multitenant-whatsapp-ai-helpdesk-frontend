// ** React Imports
import { useEffect, useRef, useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'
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
  mdAbove: boolean
  onToggleLeftSidebar: () => void
  onToggleRightSidebar: () => void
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
    mdAbove,
    onToggleLeftSidebar,
    onToggleRightSidebar
  } = props

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeConv?.messages])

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
        currentUserName={currentUserName}
        mdAbove={mdAbove}
        onTakeOver={onTakeOver}
        onReleaseToBot={onReleaseToBot}
        onToggleLeftSidebar={onToggleLeftSidebar}
        onToggleRightSidebar={onToggleRightSidebar}
      />

      {/* Messages Area */}
      <Box sx={{ flex: 1, p: 4, overflowY: 'auto' }}>
        <Stack spacing={2.5}>
          {activeConv.messages.map(msg => (
            <ChatMessageBubble key={msg.id} message={msg} onPreviewImage={setPreviewImageUrl} />
          ))}
          <div ref={messagesEndRef} />
        </Stack>
      </Box>

      {/* Input Area */}
      <Box
        sx={{
          p: 3,
          backgroundColor: 'background.paper',
          borderTop: theme => `1px solid ${theme.palette.divider}`
        }}
      >
        {activeConv.status === 'BOT_HANDLING' ? (
          <Alert severity='info' sx={{ py: 0.5, mb: 2, fontSize: '0.78rem' }}>
            La IA está respondiendo automáticamente. Si escribes un mensaje, tomarás el control y pausarás al bot.
          </Alert>
        ) : activeConv.status === 'WAITING_AGENT' ? (
          <Alert severity='warning' sx={{ py: 0.5, mb: 2, fontSize: '0.78rem' }}>
            El caso espera a un operador. Mientras nadie tome el chat, la IA habilitada puede seguir respondiendo. Si
            escribes un mensaje, tomarás el control.
          </Alert>
        ) : (
          <Alert severity='success' sx={{ py: 0.5, mb: 2, fontSize: '0.78rem' }}>
            Estás en control del chat. Tu mensaje se enviará por WhatsApp firmado a nombre de{' '}
            <strong>{currentUserName}</strong>.
          </Alert>
        )}

        <Stack direction='row' spacing={2} sx={{ alignItems: 'center' }}>
          <CustomTextField
            fullWidth
            value={inputMessage}
            onChange={e => onInputChange(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && onSendMessage()}
            placeholder={
              activeConv.status === 'BOT_HANDLING'
                ? 'Escribe para intervenir y responder como operador humano...'
                : 'Escribe tu respuesta técnica oficial por WhatsApp...'
            }
          />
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
