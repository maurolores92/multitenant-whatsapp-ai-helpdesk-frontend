// ** MUI Imports
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'
import CustomAvatar from 'src/@core/components/mui/avatar'

// ** Subcomponents & Types
import FinishChatButton from './FinishChatButton'
import { ConversationItem } from './types'
import { describeChatHandler } from './chatHandler'

interface Props {
  conversation: ConversationItem

  /** Celular: cabecera de una sola línea, estilo app de mensajería. */
  compact: boolean

  /** Celular: vuelve a la bandeja. */
  onBack?: () => void
  onTakeOver: () => void
  onReleaseToBot: () => void
  onFinish: () => void
  onToggleRightSidebar: () => void

  /** Soporte Técnico: la IA relee el chat y propone el ticket que faltó, sin escribirle al cliente. */
  onEvaluateWithAi?: () => void
}

/** Cabecera del chat: datos del cliente, quién atiende y acciones para tomar la conversación o devolverla a la IA. */
const ChatConversationHeader = (props: Props) => {
  const {
    conversation,
    compact,
    onBack,
    onTakeOver,
    onReleaseToBot,
    onFinish,
    onToggleRightSidebar,
    onEvaluateWithAi
  } = props

  const isResolved = conversation.status === 'RESOLVED'
  const finishButton = !isResolved && (
    <FinishChatButton customerName={conversation.customer.name} compact={compact} onFinish={onFinish} />
  )

  if (compact) {
    const isAgent = conversation.status === 'AGENT_HANDLING'

    return (
      <Box
        sx={{
          px: 1,
          py: 1.5,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          backgroundColor: 'background.paper',
          borderBottom: theme => `1px solid ${theme.palette.divider}`
        }}
      >
        {onBack && (
          <IconButton onClick={onBack} aria-label='Volver a los chats'>
            <Icon icon='tabler:arrow-left' />
          </IconButton>
        )}
        <Box
          onClick={onToggleRightSidebar}
          sx={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 2, cursor: 'pointer' }}
        >
          <CustomAvatar skin='light' color='success' sx={{ width: 36, height: 36, fontWeight: 600, flexShrink: 0 }}>
            {conversation.customer.initials}
          </CustomAvatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography noWrap variant='subtitle2' sx={{ fontWeight: 600 }}>
              {conversation.customer.name}
            </Typography>
            <Typography noWrap variant='caption' component='div' sx={{ color: 'text.secondary' }}>
              {isAgent
                ? `Atiende: ${describeChatHandler(conversation.assignedUser)}`
                : conversation.isVip
                ? 'Cliente VIP · sin IA'
                : conversation.status === 'WAITING_AGENT'
                ? 'Requiere atención'
                : isResolved
                ? 'Chat finalizado'
                : 'IA respondiendo'}
            </Typography>
          </Box>
        </Box>
        <Button
          size='small'
          variant={isAgent ? 'outlined' : 'contained'}
          color={isAgent ? 'secondary' : 'success'}
          onClick={isAgent ? onReleaseToBot : onTakeOver}
          startIcon={<Icon icon={isAgent ? 'tabler:robot' : 'tabler:headset'} fontSize='1rem' />}
          sx={{ flexShrink: 0, px: 2 }}
        >
          {isAgent ? 'A la IA' : 'Tomar'}
        </Button>
        {finishButton}
        {onEvaluateWithAi && (
          <IconButton size='small' onClick={onEvaluateWithAi} aria-label='Evaluar chat con IA'>
            <Icon icon='tabler:sparkles' />
          </IconButton>
        )}
        <IconButton size='small' onClick={onToggleRightSidebar} aria-label='Ficha del cliente'>
          <Icon icon='tabler:info-circle' />
        </IconButton>
      </Box>
    )
  }

  return (
  <Box
    sx={{
      px: 5,
      py: 2.5,
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 2,
      backgroundColor: 'background.paper',
      borderBottom: theme => `1px solid ${theme.palette.divider}`
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Box onClick={onToggleRightSidebar} sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: 3 }}>
        <CustomAvatar skin='light' color='success' sx={{ width: 38, height: 38, fontWeight: 600 }}>
          {conversation.customer.initials}
        </CustomAvatar>
        <Box>
          <Typography variant='h6'>
            {conversation.customer.name} ({conversation.customer.company})
          </Typography>
          <Typography variant='caption' sx={{ color: 'text.secondary' }}>
            {conversation.customer.phone} • {conversation.equipments[0]?.name || 'Equipo general'}
          </Typography>
        </Box>
      </Box>
    </Box>

    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
      {conversation.isVip && (
        <Tooltip title='La IA no le responde: lo atiende siempre una persona' arrow>
          <span>
            <CustomChip
              rounded
              skin='light'
              size='small'
              color='primary'
              icon={<Icon icon='tabler:crown' fontSize='0.95rem' />}
              label='Cliente VIP'
            />
          </span>
        </Tooltip>
      )}
      {conversation.status === 'AGENT_HANDLING' ? (
        <>
          <CustomChip
            rounded
            skin='light'
            size='small'
            color='success'
            icon={<Icon icon='tabler:user-check' fontSize='0.95rem' />}
            label={`Atendido por: ${describeChatHandler(conversation.assignedUser)}`}
          />
          <Tooltip title='Silencia tu control y reactiva las respuestas automáticas de la IA' arrow>
            <Button
              size='small'
              variant='outlined'
              color='secondary'
              startIcon={<Icon icon='tabler:robot' />}
              onClick={onReleaseToBot}
            >
              Devolver a IA
            </Button>
          </Tooltip>
        </>
      ) : (
        <>
          <CustomChip
            rounded
            skin='light'
            size='small'
            color={isResolved ? 'secondary' : conversation.status === 'WAITING_AGENT' ? 'warning' : 'info'}
            icon={<Icon icon={isResolved ? 'tabler:circle-check' : 'tabler:robot'} fontSize='0.95rem' />}
            label={
              isResolved
                ? 'Chat Finalizado'
                : conversation.status === 'WAITING_AGENT'
                ? 'Requiere Atención Técnica'
                : 'IA Respondiendo en Vivo'
            }
          />
          <Tooltip title='Pausa la IA y toma el control directo de la conversación' arrow>
            <Button
              size='small'
              variant='contained'
              color='success'
              startIcon={<Icon icon='tabler:headset' />}
              onClick={onTakeOver}
            >
              Tomar Conversación
            </Button>
          </Tooltip>
        </>
      )}

      {finishButton}

      {onEvaluateWithAi && (
        <Tooltip title='La IA relee el chat y propone el ticket que haya faltado, sin escribirle al cliente' arrow>
          <Button size='small' variant='tonal' color='primary' startIcon={<Icon icon='tabler:sparkles' />} onClick={onEvaluateWithAi}>
            Evaluar con IA
          </Button>
        </Tooltip>
      )}

      <Tooltip title='Ficha del cliente, equipos y ticket'>
        <IconButton size='small' onClick={onToggleRightSidebar}>
          <Icon icon='tabler:layout-sidebar-right' />
        </IconButton>
      </Tooltip>
    </Box>
  </Box>
  )
}

export default ChatConversationHeader
