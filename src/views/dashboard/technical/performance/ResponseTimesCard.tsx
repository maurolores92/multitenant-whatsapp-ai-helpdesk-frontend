// ** MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'

// ** Local
import PerformanceStat from './PerformanceStat'
import { changeOrNull, formatDuration } from './performanceFormatters'
import { TechnicalPerformance } from './types'

interface Props {
  responseTimes: NonNullable<TechnicalPerformance['responseTimes']>
  targetSeconds: number
  comparison: string
}

const plural = (count: number, singular: string, pluralWord: string) =>
  `${count.toLocaleString('es-AR')} ${count === 1 ? singular : pluralWord}`

/**
 * Cuánto espera el cliente: la IA al primer mensaje y el equipo después de que la IA deriva el chat.
 * Lo del equipo cuenta solo el horario laboral, y solo las derivaciones que respondió una persona
 * (las que terminaron sin que hiciera falta contestar no entran).
 */
const ResponseTimesCard = ({ responseTimes: { current, previous }, targetSeconds, comparison }: Props) => {
  const targetMinutes = Math.round(targetSeconds / 60)

  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader title='Tiempos de respuesta' subheader='Mediana de espera del cliente en el período' />
      <CardContent>
        <Grid container spacing={5}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <PerformanceStat
              icon='tabler:robot'
              color='primary'
              label='La IA responde en'
              value={formatDuration(current.ai.medianSeconds)}
              caption={`En ${plural(current.ai.count, 'conversación', 'conversaciones')}`}
              change={changeOrNull(current.ai.medianSeconds, previous.ai.medianSeconds)}
              comparison={comparison}
              lowerIsBetter
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <PerformanceStat
              icon='tabler:user-check'
              color='warning'
              label='El equipo responde una derivación en'
              value={formatDuration(current.human.medianSeconds)}
              caption={`Desde la derivación, contando solo el horario laboral · ${plural(current.human.count, 'derivación respondida', 'derivaciones respondidas')}`}
              change={changeOrNull(current.human.medianSeconds, previous.human.medianSeconds)}
              comparison={comparison}
              lowerIsBetter
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <PerformanceStat
              icon='tabler:target-arrow'
              color='success'
              label={`Atendidas en menos de ${targetMinutes} min`}
              value={current.human.withinTargetRate === null ? '—' : `${current.human.withinTargetRate}%`}
              caption={`De ${plural(current.human.count, 'derivación respondida', 'derivaciones respondidas')}`}
              change={changeOrNull(current.human.withinTargetRate, previous.human.withinTargetRate)}
              comparison={comparison}
            />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}

export default ResponseTimesCard
