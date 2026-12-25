// ** React Imports
import { ReactNode } from 'react'

// ** Next Imports
import Link from 'next/link'

// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomAvatar from 'src/@core/components/mui/avatar'

// ** Helpers & Types
import { formatDateTime } from './dashboardFormatters'
import { ChipColor } from './types'

export interface HeaderAction {
  label: string
  href: string
  icon: string
}

interface Props {
  title: string
  subtitle: string
  icon: string
  color: ChipColor
  updatedAt?: string
  isLoading: boolean
  onRefresh: () => void
  actions: HeaderAction[]

  /** Selector de período de los indicadores */
  periodSelector?: ReactNode
}

/** Encabezado de un dashboard: título, período, accesos rápidos y actualización manual. */
const DashboardHeader = ({
  title,
  subtitle,
  icon,
  color,
  updatedAt,
  isLoading,
  onRefresh,
  actions,
  periodSelector
}: Props) => (
  <Card>
    <CardContent
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        justifyContent: 'space-between',
        alignItems: { xs: 'flex-start', md: 'center' },
        gap: 4
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
        <CustomAvatar skin='light' variant='rounded' color={color} sx={{ width: 52, height: 52 }}>
          <Icon icon={icon} fontSize='1.75rem' />
        </CustomAvatar>
        <Box>
          <Typography variant='h4' sx={{ mb: 0.5 }}>
            {title}
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            {subtitle}
            {updatedAt ? ` · Actualizado ${formatDateTime(updatedAt)}` : ''}
          </Typography>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        {periodSelector}
        {actions.map(action => (
          <Button
            key={action.href}
            component={Link}
            href={action.href}
            variant='tonal'
            startIcon={<Icon icon={action.icon} />}
          >
            {action.label}
          </Button>
        ))}
        <IconButton aria-label='Actualizar dashboard' disabled={isLoading} onClick={onRefresh}>
          <Icon icon='tabler:refresh' />
        </IconButton>
      </Box>
    </CardContent>
  </Card>
)

export default DashboardHeader
