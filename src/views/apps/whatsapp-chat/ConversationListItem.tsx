// ** MUI Imports
import Box from '@mui/material/Box'
import ListItem from '@mui/material/ListItem'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import ListItemText from '@mui/material/ListItemText'
import ListItemAvatar from '@mui/material/ListItemAvatar'
import ListItemButton from '@mui/material/ListItemButton'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'
import CustomAvatar from 'src/@core/components/mui/avatar'
import { hexToRGBA } from 'src/@core/utils/hex-to-rgba'

// ** Types
import { ConversationItem } from './types'

/** Umbrales de mensajes para colorear el indicador de complejidad del chat. */
const COMPLEXITY_LEVELS = [
  { min: 40, color: 'error.main' },
  { min: 15, color: 'warning.main' },
  { min: 0, color: 'text.secondary' }
] as const

const complexityColor = (count: number) => COMPLEXITY_LEVELS.find(level => count >= level.min)!.color

const firstName = (name: string) => name.split(' ')[0]

interface Props {
  conv: ConversationItem
  isSelected: boolean
  onSelect: () => void
}

const ConversationListItem = ({ conv, isSelected, onSelect }: Props) => {
  const isBot = conv.status === 'BOT_HANDLING'
  const isWaiting = conv.status === 'WAITING_AGENT'
  const isResolved = conv.status === 'RESOLVED'
  const hasUnread = conv.unreadCount > 0
  const muted = isSelected ? 'common.white' : 'text.secondary'

  return (
    <ListItem disablePadding sx={{ '&:not(:last-child)': { mb: 1 } }}>
      <ListItemButton
        disableRipple
        onClick={onSelect}
        sx={{
          py: 2.25,
          px: 3,
          width: '100%',
          borderRadius: 1,
          alignItems: 'flex-start',
          '&.MuiListItemButton-root:hover': { backgroundColor: 'action.hover' },
          ...(isSelected && {
            background: theme =>
              `linear-gradient(72.47deg, ${theme.palette.primary.main} 22.16%, ${hexToRGBA(
                theme.palette.primary.main,
                0.7
              )} 76.47%) !important`
          })
        }}
      >
        <ListItemAvatar sx={{ m: 0, alignSelf: 'center' }}>
          <CustomAvatar
            color={isSelected ? 'primary' : isWaiting ? 'warning' : 'success'}
            skin={isSelected ? 'light-static' : 'light'}
            sx={{
              width: 40,
              height: 40,
              fontWeight: 600,
              outline: theme => `2px solid ${isSelected ? theme.palette.common.white : 'transparent'}`
            }}
          >
            {conv.customer.initials}
          </CustomAvatar>
        </ListItemAvatar>
        <ListItemText
          sx={{
            my: 0,
            ml: 3,
            minWidth: 0,
            '& .MuiTypography-root': { ...(isSelected && { color: 'common.white' }) }
          }}
          primary={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography noWrap variant='subtitle2' sx={{ flex: 1, fontWeight: hasUnread ? 700 : 600, lineHeight: 1.4 }}>
                {conv.customer.name}
              </Typography>
              {hasUnread ? (
                <Tooltip
                  title={
                    conv.lastReadBy
                      ? `${conv.unreadCount} sin leer · última lectura: ${conv.lastReadBy.name}`
                      : `${conv.unreadCount} sin leer · nadie abrió este chat todavía`
                  }
                >
                  <Box
                    component='span'
                    sx={{
                      minWidth: 20,
                      height: 20,
                      px: 1.5,
                      flexShrink: 0,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 10,
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      color: 'common.white',
                      bgcolor: 'success.main',
                      ...(isSelected && { bgcolor: 'common.white', color: 'primary.main' })
                    }}
                  >
                    {conv.unreadCount > 99 ? '99+' : conv.unreadCount}
                  </Box>
                </Tooltip>
              ) : (
                conv.lastReadBy && (
                  <Tooltip title={`Leído por última vez por ${conv.lastReadBy.name}`}>
                    <Box
                      component='span'
                      sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, flexShrink: 0, maxWidth: 90, color: muted }}
                    >
                      <Icon icon='tabler:eye-check' fontSize='0.85rem' />
                      <Typography noWrap component='span' sx={{ fontSize: '0.68rem', color: 'inherit' }}>
                        {firstName(conv.lastReadBy.name)}
                      </Typography>
                    </Box>
                  </Tooltip>
                )
              )}
            </Box>
          }
          secondary={
            <Box>
              <Typography
                noWrap
                variant='caption'
                sx={{ display: 'block', ...(!isSelected && { color: 'text.secondary' }) }}
              >
                {conv.lastMessagePreview}
              </Typography>
              <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <CustomChip
                  rounded
                  size='small'
                  skin='light'
                  color={isResolved ? 'secondary' : isBot ? 'info' : isWaiting ? 'warning' : 'success'}
                  label={
                    isResolved
                      ? 'Finalizado'
                      : isBot
                      ? 'IA Activa'
                      : isWaiting
                      ? 'Requiere Técnico'
                      : conv.assignedUser?.name
                      ? `Atiende: ${conv.assignedUser.name.split(' ')[0]}`
                      : 'Operador'
                  }
                  sx={{
                    height: 20,
                    fontSize: '0.68rem',
                    ...(isSelected && {
                      bgcolor: 'rgba(255,255,255,0.22)',
                      color: 'common.white'
                    })
                  }}
                />
                <Tooltip title={`${conv.messageCount} mensajes en la conversación`}>
                  <Box
                    component='span'
                    sx={{
                      minWidth: 20,
                      height: 20,
                      px: 1,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 10,
                      border: '1px solid',
                      fontSize: '0.65rem',
                      fontWeight: 600,
                      color: isSelected ? 'common.white' : complexityColor(conv.messageCount)
                    }}
                  >
                    {conv.messageCount > 999 ? '999+' : conv.messageCount}
                  </Box>
                </Tooltip>
                <Typography
                  variant='caption'
                  sx={{ ml: 'auto', whiteSpace: 'nowrap', color: isSelected ? 'common.white' : 'text.disabled' }}
                >
                  {conv.lastMessageTime}
                </Typography>
              </Box>
            </Box>
          }
        />
      </ListItemButton>
    </ListItem>
  )
}

export default ConversationListItem
