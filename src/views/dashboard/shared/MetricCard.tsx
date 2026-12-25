// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomAvatar from 'src/@core/components/mui/avatar'

// ** Types & Subcomponents
import { ChipColor } from './types'
import { Change } from './period'
import ChangeBadge from './ChangeBadge'

interface Props {
  title: string
  value: string | number
  caption: string
  icon: string
  color: ChipColor

  /** Variación contra el período anterior (solo en métricas del período) */
  change?: Change
  comparison?: string
  lowerIsBetter?: boolean
}

/** Indicador con valor real, una aclaración y, si corresponde, la variación contra el período anterior. */
const MetricCard = ({ title, value, caption, icon, color, change, comparison, lowerIsBetter }: Props) => (
  <Card sx={{ height: '100%' }}>
    <CardContent sx={{ display: 'flex', justifyContent: 'space-between', gap: 3 }}>
      <Box>
        <Typography sx={{ mb: 1, color: 'text.secondary' }}>{title}</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1, flexWrap: 'wrap' }}>
          <Typography variant='h4'>{value}</Typography>
          {change && <ChangeBadge change={change} comparison={comparison ?? ''} lowerIsBetter={lowerIsBetter} />}
        </Box>
        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
          {caption}
        </Typography>
      </Box>
      <CustomAvatar skin='light' variant='rounded' color={color} sx={{ width: 42, height: 42 }}>
        <Icon icon={icon} fontSize='1.5rem' />
      </CustomAvatar>
    </CardContent>
  </Card>
)

export default MetricCard
