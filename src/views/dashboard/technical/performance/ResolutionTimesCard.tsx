// ** MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'

// ** Local
import PerformanceStat from './PerformanceStat'
import { changeOrNull, formatResolution } from './performanceFormatters'
import { ResolutionComparison, TechnicalPerformance } from './types'

interface Props {
  resolution: NonNullable<TechnicalPerformance['resolution']>
  comparison: string
}

const ROWS = [
  { key: 'support', label: 'Tickets de soporte', icon: 'tabler:tool', color: 'warning' },
  { key: 'supplies', label: 'Pedidos de insumos', icon: 'tabler:package', color: 'info' }
] as const

const caption = ({ current }: ResolutionComparison) =>
  current.count === 0
    ? 'Sin tickets resueltos en el período'
    : `${current.withinDayRate}% en menos de 24 h · ${current.count.toLocaleString('es-AR')} resueltos`

/** Cuánto tarda en resolverse un ticket (mediana, en horas corridas desde que se creó). */
const ResolutionTimesCard = ({ resolution, comparison }: Props) => {
  const rows = ROWS.filter(row => resolution[row.key])

  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader title='Tiempo de resolución' subheader='Mediana desde que se crea hasta que se resuelve' />
      <CardContent>
        <Grid container spacing={5}>
          {rows.map(row => {
            const data = resolution[row.key] as ResolutionComparison

            return (
              <Grid key={row.key} size={12}>
                <PerformanceStat
                  icon={row.icon}
                  color={row.color}
                  label={row.label}
                  value={formatResolution(data.current.medianHours)}
                  caption={caption(data)}
                  change={changeOrNull(data.current.medianHours, data.previous.medianHours)}
                  comparison={comparison}
                  lowerIsBetter
                />
              </Grid>
            )
          })}
        </Grid>
      </CardContent>
    </Card>
  )
}

export default ResolutionTimesCard
