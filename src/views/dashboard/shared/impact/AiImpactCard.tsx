// ** React Imports
import { ReactNode, useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomAvatar from 'src/@core/components/mui/avatar'

// ** Helpers, Types & Subcomponents
import ChangeBadge from '../ChangeBadge'
import { describeChange } from '../period'
import { formatHours, formatMoney, formatWorkdays } from '../dashboardFormatters'
import { AiImpactSummary, ImpactArea } from './types'
import SavingsBreakdownDialog from './SavingsBreakdownDialog'

interface Props {
  summary: AiImpactSummary

  /** Módulo a mostrar; sin módulo, el total de todos los del usuario (inicio) */
  area?: ImpactArea

  /** "vs. los mismos días del mes anterior" */
  comparison: string
}

const Stat = ({ label, value, extra }: { label: string; value: string; extra?: ReactNode }) => (
  <Box>
    <Typography variant='body2' sx={{ color: 'text.secondary', mb: 1 }}>
      {label}
    </Typography>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
      <Typography variant='h4'>{value}</Typography>
      {extra}
    </Box>
  </Box>
)

/**
 * Horas (y pesos) que la IA y la automatización le ahorraron al equipo en el período, con la variación
 * contra el período anterior y el desglose de "¿Cómo se calcula?".
 */
const AiImpactCard = ({ summary, area, comparison }: Props) => {
  const [isBreakdownOpen, setIsBreakdownOpen] = useState(false)
  const modules = area ? summary.modules.filter(module => module.area === area) : summary.modules
  if (modules.length === 0) return null

  const single = area ? modules[0] : null
  const hours = single ? single.current.hours : summary.totals.current.hours
  const previousHours = single ? single.previous.hours : summary.totals.previous.hours
  const money = single ? single.current.money : summary.totals.current.money
  const previousMoney = single ? single.previous.money : summary.totals.previous.money
  const offHours = modules.find(module => module.offHours)?.offHours ?? null
  const workdays = formatWorkdays(hours)

  return (
    <Card>
      <CardContent>
        <Grid container spacing={6} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, md: 5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <CustomAvatar skin='light' variant='rounded' color='primary' sx={{ width: 56, height: 56 }}>
                <Icon icon='tabler:clock-bolt' fontSize='2rem' />
              </CustomAvatar>
              <Box>
                <Typography sx={{ color: 'text.secondary' }}>Horas ahorradas por la IA</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                  <Typography variant='h3'>{formatHours(hours)}</Typography>
                  <ChangeBadge change={describeChange(hours, previousHours)} comparison={comparison} />
                </Box>
                <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                  {workdays ?? 'Tiempo que el equipo no tuvo que dedicar'}
                </Typography>
              </Box>
            </Box>
          </Grid>

          {money !== null && previousMoney !== null && (
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Stat
                label='Ahorro estimado'
                value={formatMoney(money)}
                extra={<ChangeBadge change={describeChange(money, previousMoney)} comparison={comparison} />}
              />
            </Grid>
          )}

          {offHours && (
            <Grid size={{ xs: 12, sm: 6, md: money !== null ? 2 : 4 }}>
              <Stat
                label='Atendidos fuera de horario'
                value={offHours.current.toLocaleString('es-AR')}
                extra={
                  <ChangeBadge change={describeChange(offHours.current, offHours.previous)} comparison={comparison} />
                }
              />
            </Grid>
          )}

          <Grid size={{ xs: 12, md: 'grow' }} sx={{ display: 'flex', justifyContent: { md: 'flex-end' } }}>
            <Button
              variant='tonal'
              startIcon={<Icon icon='tabler:info-circle' />}
              onClick={() => setIsBreakdownOpen(true)}
            >
              ¿Cómo se calcula?
            </Button>
          </Grid>
        </Grid>
      </CardContent>
      <SavingsBreakdownDialog
        open={isBreakdownOpen}
        onClose={() => setIsBreakdownOpen(false)}
        modules={modules}
        settings={summary.settings}
      />
    </Card>
  )
}

export default AiImpactCard
