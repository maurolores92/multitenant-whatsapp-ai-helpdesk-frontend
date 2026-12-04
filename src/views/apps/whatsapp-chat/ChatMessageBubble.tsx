// ** MUI Imports
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

// ** Custom Components
import Icon from 'src/@core/components/icon'

// ** Types & Subcomponents
import { ChatMessage } from './types'
import MessageAttachment from './MessageAttachment'
import MessageDeliveryTicks from './MessageDeliveryTicks'

interface Props {
  message: ChatMessage
  onPreviewImage: (url: string) => void
}

/** Burbuja de un mensaje del chat: cliente a la izquierda; IA y operador a la derecha con sus tildes de WhatsApp. */
const ChatMessageBubble = ({ message: msg, onPreviewImage }: Props) => {
  const isCustomer = msg.senderType === 'CUSTOMER'
  const isBot = msg.senderType === 'BOT'
  const isAgent = msg.senderType === 'AGENT'

  if (msg.senderType === 'SYSTEM') {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', my: 1 }}>
        <Chip size='small' variant='outlined' label={`${msg.content} • ${msg.time}`} />
      </Box>
    )
  }

  return (
    <Box sx={{ alignSelf: isCustomer ? 'flex-start' : 'flex-end', maxWidth: { xs: '90%', sm: '75%' } }}>
      <Paper
        elevation={1}
        sx={{
          p: 3,
          borderRadius: 2,
          bgcolor: isCustomer ? 'background.paper' : 'primary.main',
          color: isCustomer ? 'text.primary' : 'common.white',
          ...(isBot && {
            bgcolor: theme => (theme.palette.mode === 'light' ? 'rgba(0, 207, 232, 0.14)' : 'rgba(0, 207, 232, 0.22)'),
            color: 'text.primary',
            borderLeft: theme => `4px solid ${theme.palette.info.main}`
          })
        }}
      >
        <Stack direction='row' spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
          {isBot && <Icon icon='tabler:robot' fontSize='1rem' />}
          {isAgent && <Icon icon='tabler:user-check' fontSize='1rem' />}
          <Typography
            variant='caption'
            sx={{ fontWeight: 700, color: isAgent ? 'common.white' : isBot ? 'info.main' : 'text.secondary' }}
          >
            {msg.senderName}
          </Typography>
        </Stack>

        <MessageAttachment
          mediaUrl={msg.mediaUrl}
          mediaType={msg.mediaType}
          isAgent={isAgent}
          onPreviewImage={onPreviewImage}
        />

        <Typography variant='body2' sx={{ whiteSpace: 'pre-wrap', color: isAgent ? 'common.white' : 'text.primary' }}>
          {msg.content}
        </Typography>

        <Box sx={{ textAlign: 'right', mt: 1 }}>
          <Typography
            variant='caption'
            sx={{ fontSize: '0.68rem', color: isAgent ? 'rgba(255,255,255,0.8)' : 'text.disabled' }}
          >
            {msg.time}
            {isAgent && ' • Firma de operador'}
          </Typography>
          {!isCustomer && (
            <MessageDeliveryTicks status={msg.deliveryStatus} error={msg.deliveryError} onDarkBubble={isAgent} />
          )}
        </Box>
      </Paper>
    </Box>
  )
}

export default ChatMessageBubble
