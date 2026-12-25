// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import { alpha, useTheme } from '@mui/material/styles'

// ** Local
import { describeSlot, isWorkSlot, offHoursShare, WEEKDAYS } from './performanceFormatters'
import { DemandHeatmap, TechnicalPerformance } from './types'

interface Props {
  demand: DemandHeatmap
  workHours: TechnicalPerformance['workHours']
  periodLabel: string
}

const HOURS = Array.from({ length: 24 }, (_, hour) => hour)
const CELL = 22

/** Cuándo escriben los clientes: consultas por día de la semana y hora, con el horario laboral marcado. */
const DemandHeatmapCard = ({ demand, workHours, periodLabel }: Props) => {
  const theme = useTheme()
  const max = Math.max(1, ...demand.counts.flat())
  const outside = offHoursShare(demand.counts, workHours)

  const summary = demand.peak
    ? `Pico: ${describeSlot(demand.peak.weekday, demand.peak.hour)} (${demand.peak.count} consultas).${
        outside === null ? '' : ` El ${outside}% llega fuera del horario laboral.`
      }`
    : 'Todavía no hay consultas en el período.'

  return (
    <Card>
      <CardHeader
        title='¿Cuándo escriben los clientes?'
        subheader={`${demand.total.toLocaleString('es-AR')} consultas · ${periodLabel}`}
      />
      <CardContent>
        <Typography variant='body2' sx={{ mb: 4 }}>
          {summary}
        </Typography>
        <Box sx={{ overflowX: 'auto' }}>
          <Box
            role='table'
            aria-label='Consultas por día y hora'
            sx={{
              display: 'grid',
              gridTemplateColumns: `72px repeat(24, minmax(${CELL}px, 1fr))`,
              gap: '3px',
              minWidth: 72 + 24 * (CELL + 3)
            }}
          >
            <Box />
            {HOURS.map(hour => (
              <Typography
                key={hour}
                variant='caption'
                sx={{ color: 'text.secondary', textAlign: 'center', visibility: hour % 3 ? 'hidden' : 'visible' }}
              >
                {hour}
              </Typography>
            ))}
            {demand.counts.map((hours, weekday) => (
              <Box key={weekday} role='row' sx={{ display: 'contents' }}>
                <Typography variant='caption' sx={{ color: 'text.secondary', alignSelf: 'center' }}>
                  {WEEKDAYS[weekday]}
                </Typography>
                {hours.map((count, hour) => {
                  const inWorkHours = isWorkSlot(weekday, hour, workHours)

                  return (
                    <Tooltip
                      key={hour}
                      title={`${WEEKDAYS[weekday]} de ${hour} a ${hour + 1} h: ${count} ${count === 1 ? 'consulta' : 'consultas'}${inWorkHours ? '' : ' (fuera de horario)'}`}
                    >
                      <Box
                        role='cell'
                        aria-label={`${WEEKDAYS[weekday]} ${hour} h: ${count}`}
                        sx={{
                          height: CELL,
                          borderRadius: 1,
                          bgcolor: count
                            ? alpha(theme.palette.primary.main, 0.15 + 0.85 * (count / max))
                            : theme.palette.action.hover,
                          outline: inWorkHours ? 'none' : `1px dashed ${theme.palette.divider}`,
                          outlineOffset: -1
                        }}
                      />
                    </Tooltip>
                  )
                })}
              </Box>
            ))}
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 4, flexWrap: 'wrap' }}>
          <Typography variant='caption' sx={{ color: 'text.secondary' }}>
            Menos
          </Typography>
          {[0.15, 0.4, 0.65, 1].map(level => (
            <Box
              key={level}
              sx={{ width: 14, height: 14, borderRadius: 0.5, bgcolor: alpha(theme.palette.primary.main, level) }}
            />
          ))}
          <Typography variant='caption' sx={{ color: 'text.secondary' }}>
            Más · Borde punteado: fuera del horario laboral
          </Typography>
        </Box>
      </CardContent>
    </Card>
  )
}

export default DemandHeatmapCard
