// ** MUI Imports
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomAvatar from 'src/@core/components/mui/avatar'

// ** Shared
import ChangeBadge from '../../shared/ChangeBadge'
import { Change } from '../../shared/period'

type StatColor = 'primary' | 'success' | 'warning' | 'info' | 'error' | 'secondary'

interface Props {
  icon: string
  color: StatColor
  label: string
  value: string
  caption: string
  change: Change | null
  comparison: string
  lowerIsBetter?: boolean
}

/** Un indicador de rendimiento: valor principal, variación contra el período anterior y aclaración. */
const PerformanceStat = ({ icon, color, label, value, caption, change, comparison, lowerIsBetter }: Props) => (
  <Box sx={{ display: 'flex', gap: 3 }}>
    <CustomAvatar skin='light' variant='rounded' color={color} sx={{ width: 42, height: 42 }}>
      <Icon icon={icon} fontSize='1.5rem' />
    </CustomAvatar>
    <Box sx={{ minWidth: 0 }}>
      <Typography variant='body2' sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Typography variant='h5'>{value}</Typography>
        {change && <ChangeBadge change={change} comparison={comparison} lowerIsBetter={lowerIsBetter} />}
      </Box>
      <Typography variant='caption' sx={{ color: 'text.secondary' }}>
        {caption}
      </Typography>
    </Box>
  </Box>
)

export default PerformanceStat
