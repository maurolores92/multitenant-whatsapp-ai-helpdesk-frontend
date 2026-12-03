// ** React Imports
import { ReactNode } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import List from '@mui/material/List'
import Badge from '@mui/material/Badge'
import Drawer from '@mui/material/Drawer'
import ListItem from '@mui/material/ListItem'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import InputAdornment from '@mui/material/InputAdornment'
import Tooltip from '@mui/material/Tooltip'

// ** Third Party Components
import PerfectScrollbar from 'react-perfect-scrollbar'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomAvatar from 'src/@core/components/mui/avatar'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Types
import { ConversationItem } from './types'
import ConversationListItem from './ConversationListItem'

interface Props {
  conversations: ConversationItem[]
  selectedConvId: string
  searchQuery: string
  onSearchChange: (q: string) => void
  onSelectConv: (id: string) => void
  onRefresh: () => void
  isRefreshing: boolean
  mdAbove: boolean
  hidden: boolean
  leftSidebarOpen: boolean
  onToggleLeftSidebar: () => void
  sidebarWidth: number
  operatorName: string
  operatorInitials: string
  moduleSelector: ReactNode
}

const ScrollWrapper = ({ children, hidden }: { children: ReactNode; hidden: boolean }) => {
  if (hidden) {
    return <Box sx={{ height: '100%', overflow: 'auto' }}>{children}</Box>
  }

  return <PerfectScrollbar options={{ wheelPropagation: false }}>{children}</PerfectScrollbar>
}

const ChatSidebarLeft = (props: Props) => {
  const {
    conversations,
    selectedConvId,
    searchQuery,
    onSearchChange,
    onSelectConv,
    onRefresh,
    isRefreshing,
    mdAbove,
    hidden,
    leftSidebarOpen,
    onToggleLeftSidebar,
    sidebarWidth,
    operatorName,
    operatorInitials,
    moduleSelector
  } = props

  const filtered = conversations.filter(c => {
    const q = searchQuery.toLowerCase().trim()
    if (!q) return true

    return (
      c.customer.name.toLowerCase().includes(q) ||
      c.customer.company.toLowerCase().includes(q) ||
      c.customer.phone.toLowerCase().includes(q)
    )
  })

  return (
    <Drawer
      open={leftSidebarOpen}
      onClose={onToggleLeftSidebar}
      variant={mdAbove ? 'permanent' : 'temporary'}
      ModalProps={{ disablePortal: true, keepMounted: true }}
      sx={{
        zIndex: 7,
        height: '100%',
        display: 'block',
        position: mdAbove ? 'static' : 'absolute',
        '& .MuiDrawer-paper': {
          boxShadow: 'none',
          width: sidebarWidth,
          position: mdAbove ? 'static' : 'absolute',
          borderTopLeftRadius: theme => theme.shape.borderRadius,
          borderBottomLeftRadius: theme => theme.shape.borderRadius
        },
        '& > .MuiBackdrop-root': {
          borderRadius: 1,
          position: 'absolute',
          zIndex: theme => theme.zIndex.drawer - 1
        }
      }}
    >
      {/* Top Operator & Search */}
      <Box
        sx={{
          py: 3,
          px: 4,
          display: 'flex',
          alignItems: 'center',
          gap: 2.5,
          borderBottom: theme => `1px solid ${theme.palette.divider}`
        }}
      >
        <Tooltip title={`Conectado: ${operatorName}`}>
          <Badge
            overlap='circular'
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            badgeContent={
              <Box
                component='span'
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: 'success.main',
                  boxShadow: theme => `0 0 0 2px ${theme.palette.background.paper}`
                }}
              />
            }
          >
            <CustomAvatar skin='light' color='primary' sx={{ width: 38, height: 38, fontWeight: 600 }}>
              {operatorInitials}
            </CustomAvatar>
          </Badge>
        </Tooltip>

        <CustomTextField
          fullWidth
          value={searchQuery}
          onChange={e => onSearchChange(e.target.value)}
          placeholder='Buscar cliente o teléfono...'
          sx={{ '& .MuiInputBase-root': { borderRadius: '30px !important' } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start' sx={{ color: 'text.secondary' }}>
                <Icon fontSize='1.125rem' icon='tabler:search' />
              </InputAdornment>
            )
          }}
        />

        <Tooltip title='Actualizar conversaciones'>
          <IconButton size='small' onClick={onRefresh} disabled={isRefreshing}>
            <Icon icon='tabler:refresh' fontSize='1.25rem' />
          </IconButton>
        </Tooltip>

        {!mdAbove && (
          <IconButton size='small' onClick={onToggleLeftSidebar}>
            <Icon icon='tabler:x' />
          </IconButton>
        )}
      </Box>

      {/* Línea de WhatsApp (módulo) */}
      <Box sx={{ px: 4, py: 3, borderBottom: theme => `1px solid ${theme.palette.divider}` }}>{moduleSelector}</Box>

      {/* Conversations List */}
      <Box sx={{ flexGrow: 1, minHeight: 0 }}>
        <ScrollWrapper hidden={hidden}>
          <Box sx={{ p: theme => theme.spacing(4, 3) }}>
            <Typography variant='h6' sx={{ ml: 2, mb: 2.5, color: 'primary.main', fontWeight: 600 }}>
              Bandeja WhatsApp ({filtered.length})
            </Typography>
            <List sx={{ p: 0 }}>
              {filtered.length === 0 ? (
                <ListItem>
                  <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                    {searchQuery ? 'No se encontraron conversaciones' : 'Todavía no hay conversaciones en esta línea'}
                  </Typography>
                </ListItem>
              ) : (
                filtered.map(conv => (
                  <ConversationListItem
                    key={conv.id}
                    conv={conv}
                    isSelected={conv.id === selectedConvId}
                    onSelect={() => {
                      onSelectConv(conv.id)
                      if (!mdAbove) onToggleLeftSidebar()
                    }}
                  />
                ))
              )}
            </List>
          </Box>
        </ScrollWrapper>
      </Box>
    </Drawer>
  )
}

export default ChatSidebarLeft
