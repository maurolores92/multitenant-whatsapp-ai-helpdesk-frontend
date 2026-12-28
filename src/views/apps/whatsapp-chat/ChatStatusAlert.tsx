// ** MUI Imports
import Alert from '@mui/material/Alert'

// ** Types
import { ConversationItem } from './types'

interface Props {
  status: ConversationItem['status']
  currentUserName: string
  compact: boolean
}

/** Quién está atendiendo el chat y qué pasa si el operador escribe. */
const ChatStatusAlert = ({ status, currentUserName, compact }: Props) => {
  const sx = { py: compact ? 0 : 0.5, mb: compact ? 1.5 : 2, fontSize: compact ? '0.72rem' : '0.78rem' }

  if (status === 'BOT_HANDLING') {
    return (
      <Alert severity='info' sx={sx}>
        {compact
          ? 'La IA está respondiendo. Si escribes, tomás el control.'
          : 'La IA está respondiendo automáticamente. Si escribes un mensaje, tomarás el control y pausarás al bot.'}
      </Alert>
    )
  }

  if (status === 'WAITING_AGENT') {
    return (
      <Alert severity='warning' sx={sx}>
        {compact
          ? 'Espera a un operador. Si escribes, tomás el control.'
          : 'El caso espera a un operador. Mientras nadie tome el chat, la IA habilitada puede seguir respondiendo. Si escribes un mensaje, tomarás el control.'}
      </Alert>
    )
  }

  if (status === 'RESOLVED') {
    return (
      <Alert severity='info' sx={sx}>
        {compact ? 'Chat finalizado.' : 'Chat finalizado. Si escribes un mensaje, se vuelve a abrir a tu nombre.'}
      </Alert>
    )
  }

  return (
    <Alert severity='success' sx={sx}>
      {compact ? 'Respondés como ' : 'Estás en control del chat. Tu mensaje se enviará por WhatsApp firmado a nombre de '}
      <strong>{currentUserName}</strong>.
    </Alert>
  )
}

export default ChatStatusAlert
