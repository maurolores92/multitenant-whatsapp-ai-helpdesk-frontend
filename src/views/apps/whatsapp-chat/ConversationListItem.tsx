// ** MUI Imports
import Box from '@mui/material/Box'
import ListItem from '@mui/material/ListItem'
import Typography from '@mui/material/Typography'
import ListItemText from '@mui/material/ListItemText'
import ListItemAvatar from '@mui/material/ListItemAvatar'
import ListItemButton from '@mui/material/ListItemButton'

// ** Custom Components
import CustomChip from 'src/@core/components/mui/chip'
import CustomAvatar from 'src/@core/components/mui/avatar'
import { hexToRGBA } from 'src/@core/utils/hex-to-rgba'

// ** Types
import { ConversationItem } from './types'

interface Props {
  conv: ConversationItem
  isSelected: boolean
  onSelect: () => void
}

const ConversationListItem = ({ conv, isSelected, onSelect }: Props) => {
  const isBot = conv.status === 'BOT_HANDLING'
  const isWaiting = conv.status === 'WAITING_AGENT'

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
            mr: 1.5,
            '& .MuiTypography-root': { ...(isSelected && { color: 'common.white' }) }
          }}
          primary={
            <Typography noWrap variant='subtitle1' sx={{ fontWeight: 600 }}>
              {conv.customer.name}
            </Typography>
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
              <Box sx={{ mt: 1 }}>
                <CustomChip
                  rounded
                  size='small'
                  skin='light'
                  color={isBot ? 'info' : isWaiting ? 'warning' : 'success'}
                  label={
                    isBot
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
              </Box>
            </Box>
          }
        />
        <Typography
          variant='caption'
          sx={{ whiteSpace: 'nowrap', color: isSelected ? 'common.white' : 'text.disabled' }}
        >
          {conv.lastMessageTime}
        </Typography>
      </ListItemButton>
    </ListItem>
  )
}

export default ConversationListItem
