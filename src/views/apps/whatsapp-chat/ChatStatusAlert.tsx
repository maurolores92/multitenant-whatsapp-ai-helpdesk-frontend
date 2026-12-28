// ** MUI Imports
import Alert from '@mui/material/Alert'

// ** Types & Helpers
import { ConversationItem } from './types'
import { describeChatHandler, resolveChatHandlerKind } from './chatHandler'

interface Props {
  status: ConversationItem['status']
  assignedUser: ConversationItem['assignedUser']
  isVip: boolean
  currentUserName: string
  compact: boolean
}

/** Quién está atendiendo el chat y qué pasa si el operador escribe. */
const ChatStatusAlert = ({ status, assignedUser, isVip, currentUserName, compact }: Props) => {
  const sx = { py: compact ? 0 : 0.5, mb: compact ? 1.5 : 2, fontSize: compact ? '0.72rem' : '0.78rem' }

  // A un Cliente VIP la IA nunca le responde: mientras nadie lo tome, espera a una persona
  if (isVip && (status === 'BOT_HANDLING' || status === 'WAITING_AGENT')) {
    return (
      <Alert severity='warning' sx={sx}>
        {compact
          ? 'Cliente VIP: la IA no le responde.'
          : 'Cliente VIP: la IA no le responde. Si escribes un mensaje, lo atenderás vos.'}
      </Alert>
    )
  }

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

  const handlerKind = resolveChatHandlerKind(assignedUser, currentUserName)

  // Mirar un chat no lo toma: solo se avisa quién lo atiende y que la IA está pausada
  if (handlerKind !== 'me') {
    return (
      <Alert severity='warning' sx={sx}>
        {handlerKind === 'business-app'
          ? compact
            ? 'Se respondió desde el celular: la IA está pausada.'
            : 'Se respondió desde la app WhatsApp Business del celular: la IA está pausada en este chat. Usá «Devolver a IA» para que vuelva a responder.'
          : compact
          ? `Lo atiende ${describeChatHandler(assignedUser)}: la IA está pausada.`
          : `Lo atiende ${describeChatHandler(assignedUser)}: la IA está pausada en este chat. Si escribes un mensaje, saldrá a tu nombre.`}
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
