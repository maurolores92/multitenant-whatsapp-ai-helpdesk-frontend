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

// ** Types
import { ConversationItem } from './types'

interface Props {
  conversation: ConversationItem
  currentUserName: string
  mdAbove: boolean
  onTakeOver: () => void
  onReleaseToBot: () => void
  onToggleLeftSidebar: () => void
  onToggleRightSidebar: () => void
}

/** Cabecera del chat: datos del cliente, quién atiende y acciones para tomar la conversación o devolverla a la IA. */
const ChatConversationHeader = (props: Props) => {
  const {
    conversation,
    currentUserName,
    mdAbove,
    onTakeOver,
    onReleaseToBot,
    onToggleLeftSidebar,
    onToggleRightSidebar
  } = props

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
      {!mdAbove && (
        <IconButton onClick={onToggleLeftSidebar}>
          <Icon icon='tabler:menu-2' />
        </IconButton>
      )}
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
      {conversation.status === 'AGENT_HANDLING' ? (
        <>
          <CustomChip
            rounded
            skin='light'
            size='small'
            color='success'
            icon={<Icon icon='tabler:user-check' fontSize='0.95rem' />}
            label={`Atendido por: ${conversation.assignedUser?.name || currentUserName}`}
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
            color={conversation.status === 'WAITING_AGENT' ? 'warning' : 'info'}
            icon={<Icon icon='tabler:robot' fontSize='0.95rem' />}
            label={conversation.status === 'WAITING_AGENT' ? 'Requiere Atención Técnica' : 'IA Respondiendo en Vivo'}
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
