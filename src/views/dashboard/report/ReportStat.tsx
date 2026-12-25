// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'

// ** Shared
import ChangeBadge from '../shared/ChangeBadge'
import { Change } from '../shared/period'

interface Props {
  label: string
  value: string
  caption?: string
  change?: Change | null
  lowerIsBetter?: boolean
}

/** Indicador del informe con la variación contra el mes anterior. */
const ReportStat = ({ label, value, caption, change, lowerIsBetter }: Props) => (
  <Card variant='outlined' sx={{ height: '100%' }}>
    <CardContent>
      <Typography variant='body2' sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', my: 1 }}>
        <Typography variant='h4'>{value}</Typography>
        {change && <ChangeBadge change={change} comparison='vs. el mes anterior' lowerIsBetter={lowerIsBetter} />}
      </Box>
      {caption && (
        <Typography variant='caption' sx={{ color: 'text.secondary' }}>
          {caption}
        </Typography>
      )}
    </CardContent>
  </Card>
)

export default ReportStat
