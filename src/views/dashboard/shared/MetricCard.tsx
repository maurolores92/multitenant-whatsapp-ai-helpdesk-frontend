// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomAvatar from 'src/@core/components/mui/avatar'

// ** Types
import { ChipColor } from './types'

interface Props {
  title: string
  value: string | number
  caption: string
  icon: string
  color: ChipColor
}

/** Indicador con valor real y una aclaración (sin tendencias inventadas). */
const MetricCard = ({ title, value, caption, icon, color }: Props) => (
  <Card sx={{ height: '100%' }}>
    <CardContent sx={{ display: 'flex', justifyContent: 'space-between', gap: 3 }}>
      <Box>
        <Typography sx={{ mb: 1, color: 'text.secondary' }}>{title}</Typography>
        <Typography variant='h4' sx={{ mb: 1 }}>
          {value}
        </Typography>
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
