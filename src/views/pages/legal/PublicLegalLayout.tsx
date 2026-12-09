// ** React Imports
import { ReactNode } from 'react'

// ** Next Imports
import Link from 'next/link'

// ** MUI Imports
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import ListItem from '@mui/material/ListItem'
import ListItemIcon from '@mui/material/ListItemIcon'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'

// ** Icon & Layout Imports
import Icon from 'src/@core/components/icon'
import BlankLayout from 'src/@core/layouts/BlankLayout'
import UserLayout from 'src/layouts/UserLayout'
import AppLogo from 'src/layouts/components/AppLogo'
import AppBrandName from 'src/layouts/components/AppBrandName'
import { useAuth } from 'src/hooks/useAuth'

export const LEGAL_COMPANY = {
  legalName: 'Help Copies S.R.L.',
  brandName: 'HelpCopies SRL',
  address: 'Rivadavia 3869, Mar del Plata, Provincia de Buenos Aires, Argentina',
  email: 'privacidad@helpcopies.com',
  updatedAt: '9 de diciembre de 2026'
}

/**
 * Envuelve páginas legales públicas (/privacy-policy, /data-deletion):
 * mantiene el navbar si hay sesión activa o muestra un encabezado público limpio si es visitante/validador.
 */
export const PublicLegalLayout = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth()

  if (user) {
    return <UserLayout>{children}</UserLayout>
  }

  return (
    <BlankLayout>
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', py: { xs: 4, md: 6 } }}>
        <Container maxWidth='md'>
          <Paper
            elevation={0}
            sx={{
              px: 4,
              py: 3,
              mb: 4,
              borderRadius: 2,
              border: theme => `1px solid ${theme.palette.divider}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 2
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <AppLogo size={32} />
              <AppBrandName variant='h5' />
            </Box>
            <Button component={Link} href='/login' variant='outlined' size='small' startIcon={<Icon icon='tabler:login' />}>
              Acceso al sistema
            </Button>
          </Paper>
        </Container>
        {children}
      </Box>
    </BlankLayout>
  )
}

export const LegalCompanyCards = () => (
  <Box
    sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
      gap: 3,
      mb: 4
    }}
  >
    <Paper variant='outlined' sx={{ p: 3, height: '100%' }}>
      <Typography variant='caption' sx={{ color: 'text.disabled', textTransform: 'uppercase', fontWeight: 700 }}>
        Responsable
      </Typography>
      <Typography variant='body2' sx={{ fontWeight: 600, mt: 0.5 }}>
        {LEGAL_COMPANY.legalName}
      </Typography>
    </Paper>
    <Paper variant='outlined' sx={{ p: 3, height: '100%' }}>
      <Typography variant='caption' sx={{ color: 'text.disabled', textTransform: 'uppercase', fontWeight: 700 }}>
        Domicilio
      </Typography>
      <Typography variant='body2' sx={{ fontWeight: 600, mt: 0.5 }}>
        {LEGAL_COMPANY.address}
      </Typography>
    </Paper>
    <Paper variant='outlined' sx={{ p: 3, height: '100%' }}>
      <Typography variant='caption' sx={{ color: 'text.disabled', textTransform: 'uppercase', fontWeight: 700 }}>
        Contacto de Privacidad
      </Typography>
      <Typography variant='body2' sx={{ fontWeight: 600, mt: 0.5 }}>
        <a href={`mailto:${LEGAL_COMPANY.email}`} style={{ color: 'inherit' }}>
          {LEGAL_COMPANY.email}
        </a>
      </Typography>
    </Paper>
  </Box>
)

export const LegalSectionHeading = ({ icon, title, id }: { icon: string; title: string; id?: string }) => (
  <Box id={id} sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, scrollMarginTop: 88 }}>
    <Box
      sx={{
        width: 34,
        height: 34,
        borderRadius: 1.5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'action.selected',
        color: 'primary.main',
        flexShrink: 0
      }}
    >
      <Icon icon={icon} fontSize='1.2rem' />
    </Box>
    <Typography variant='h6' sx={{ fontWeight: 700 }}>
      {title}
    </Typography>
  </Box>
)

export const LegalBullet = ({ icon, color, children }: { icon: string; color: string; children: ReactNode }) => (
  <ListItem sx={{ px: 0, py: 0.75, alignItems: 'flex-start' }}>
    <ListItemIcon sx={{ minWidth: 28, mt: 0.5, color }}>
      <Icon icon={icon} fontSize='1rem' />
    </ListItemIcon>
    <Typography variant='body2' sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
      {children}
    </Typography>
  </ListItem>
)
