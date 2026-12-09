// ** React Imports
import { ElementType } from 'react'

// ** Next Imports
import Link from 'next/link'
import { useRouter } from 'next/router'

// ** MUI Imports
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton, { ListItemButtonProps } from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import Typography from '@mui/material/Typography'
import { styled } from '@mui/material/styles'

// ** Custom Components & Configs
import UserIcon from 'src/layouts/components/UserIcon'
import { Settings } from 'src/@core/context/settingsContext'
import { hexToRGBA } from 'src/@core/utils/hex-to-rgba'

interface NavPrivacyLinkProps {
  navHover?: boolean
  settings: Settings
  navVisible?: boolean
  collapsedNavWidth: number
  navigationBorderWidth: number
  toggleNavVisibility: () => void
}

const FooterNavButton = styled(ListItemButton)<
  ListItemButtonProps & { component?: ElementType; href: string }
>(({ theme }) => ({
  width: '100%',
  marginLeft: theme.spacing(3.5),
  marginRight: theme.spacing(3.5),
  borderRadius: theme.shape.borderRadius,
  transition: 'padding-left .25s ease-in-out, padding-right .25s ease-in-out',
  '&:hover': {
    backgroundColor: theme.palette.action.hover
  },
  '&.active': {
    '&, &:hover': {
      boxShadow: `0px 2px 6px ${hexToRGBA(theme.palette.primary.main, 0.48)}`,
      background: `linear-gradient(72.47deg, ${theme.palette.primary.main} 22.16%, ${hexToRGBA(
        theme.palette.primary.main,
        0.7
      )} 76.47%)`
    },
    '& .MuiTypography-root, & svg': {
      color: `${theme.palette.common.white} !important`
    }
  }
}))

/**
 * Enlace fijo al pie del menú lateral vertical para acceder a Política de Privacidad y Términos.
 */
const NavPrivacyLink = ({
  navHover,
  settings,
  navVisible,
  collapsedNavWidth,
  navigationBorderWidth,
  toggleNavVisibility
}: NavPrivacyLinkProps) => {
  const router = useRouter()
  const { navCollapsed } = settings
  const isCollapsed = Boolean(navCollapsed && !navHover)
  const isActive = router.pathname === '/privacy-policy'

  return (
    <Box sx={{ mt: 'auto', pb: 2 }}>
      <Divider sx={{ mb: 1.5, mx: isCollapsed ? 2 : 3.5 }} />
      <List disablePadding className='nav-items'>
        <ListItem disablePadding className='nav-link' sx={{ px: '0 !important' }}>
          <FooterNavButton
            component={Link}
            href='/privacy-policy'
            className={isActive ? 'active' : ''}
            onClick={() => {
              if (navVisible) toggleNavVisibility()
            }}
            sx={{
              py: 2,
              cursor: 'pointer',
              px: isCollapsed ? (collapsedNavWidth - navigationBorderWidth - 22 - 28) / 8 : 4,
              '& .MuiTypography-root, & svg': {
                color: 'text.secondary'
              }
            }}
          >
            <ListItemIcon
              sx={{
                transition: 'margin .25s ease-in-out',
                mr: isCollapsed ? 0 : 2,
                '& svg': { fontSize: '1.375rem' }
              }}
            >
              <UserIcon icon='tabler:shield-lock' />
            </ListItemIcon>
            <Box
              sx={{
                width: '100%',
                overflow: 'hidden',
                transition: 'opacity .25s ease-in-out',
                opacity: isCollapsed ? 0 : 1
              }}
            >
              <Typography noWrap variant='body2' sx={{ fontWeight: 500 }}>
                Política de Privacidad
              </Typography>
            </Box>
          </FooterNavButton>
        </ListItem>
      </List>
    </Box>
  )
}

export default NavPrivacyLink
