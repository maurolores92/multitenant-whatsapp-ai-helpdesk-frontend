// ** Next Imports
import Link from 'next/link'

// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomAvatar from 'src/@core/components/mui/avatar'

// ** Helpers & Types
import ChangeBadge from '../ChangeBadge'
import { describeChange } from '../period'
import { formatHours, formatMoney } from '../dashboardFormatters'
import { IMPACT_AREA_META, ModuleImpact } from './types'

interface Props {
  module: ModuleImpact
  comparison: string
}

/** Ahorro de un módulo en el inicio, con acceso a su dashboard. */
const ModuleImpactCard = ({ module, comparison }: Props) => {
  const meta = IMPACT_AREA_META[module.area]
  const topTask = [...module.current.items].sort((a, b) => b.totalMinutes - a.totalMinutes)[0]

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 3, height: '100%' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <CustomAvatar skin='light' variant='rounded' color='primary' sx={{ width: 40, height: 40 }}>
            <Icon icon={meta.icon} />
          </CustomAvatar>
          <Typography variant='h6'>{meta.label}</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Typography variant='h4'>{formatHours(module.current.hours)}</Typography>
          <ChangeBadge change={describeChange(module.current.hours, module.previous.hours)} comparison={comparison} />
        </Box>
        <Typography variant='body2' sx={{ color: 'text.secondary', flexGrow: 1 }}>
          {module.current.money !== null ? `${formatMoney(module.current.money)} ahorrados. ` : ''}
          {topTask && topTask.count > 0
            ? `Lo que más ahorra: ${topTask.label.toLowerCase()} (${topTask.count.toLocaleString('es-AR')}).`
            : 'Todavía no hay actividad en este período.'}
        </Typography>
        <Box>
          <Button component={Link} href={meta.dashboard} variant='tonal' endIcon={<Icon icon='tabler:arrow-right' />}>
            Ver dashboard
          </Button>
        </Box>
      </CardContent>
    </Card>
  )
}

export default ModuleImpactCard
