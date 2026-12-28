// ** React Imports
import { ReactElement } from 'react'

// ** MUI Imports
import Grid from '@mui/material/Grid'
import Alert from '@mui/material/Alert'

// ** Shared
import DashboardStatus from '../shared/DashboardStatus'
import { useDashboardSummary } from '../shared/useDashboardSummary'
import { describeChange } from '../shared/period'
import { percentage } from '../shared/dashboardFormatters'
import { cardGridSizes } from '../shared/gridLayout'
import AiImpactCard from '../shared/impact/AiImpactCard'
import { AiImpactSummary } from '../shared/impact/types'
import { TechnicalDashboardSummary } from '../technical/types'
import TicketsByReasonCard from '../technical/TicketsByReasonCard'
import ResponseTimesCard from '../technical/performance/ResponseTimesCard'
import ResolutionTimesCard from '../technical/performance/ResolutionTimesCard'
import DemandHeatmapCard from '../technical/performance/DemandHeatmapCard'
import { TechnicalPerformance } from '../technical/performance/types'

// ** Report
import ReportShell from './ReportShell'
import ReportStat from './ReportStat'
import { useReportMonth } from './useReportMonth'
import { currentMonthKey, monthLabel } from './reportMonth'

const COMPARISON = 'vs. el mes anterior'

/** Informe mensual de Soporte Técnico: impacto de la IA, chats, tickets, tiempos y demanda. */
const TechnicalReportView = () => {
  const { month, setMonth, withMonth } = useReportMonth()
  const summary = useDashboardSummary<TechnicalDashboardSummary>(withMonth('/dashboard/technical-service'))
  const impact = useDashboardSummary<AiImpactSummary>(withMonth('/dashboard/impact'))
  const performance = useDashboardSummary<TechnicalPerformance>(withMonth('/dashboard/technical-service/performance'))

  const data = summary.data
  const perf = performance.data
  const isReady = Boolean(data && impact.data && perf)
  const chats = data?.chats
  const tickets = data?.tickets

  // Indicadores según los permisos: siempre ocupan filas completas
  const stats: ReactElement[] = [
    ...(chats
      ? [
          <ReportStat
            key='resolved'
            label='Chats resueltos'
            value={chats.resolved.toLocaleString('es-AR')}
            change={describeChange(chats.resolved, chats.previous.resolved)}
          />,
          <ReportStat
            key='ai'
            label='Resueltos solo por la IA'
            value={`${percentage(chats.resolvedByAi, chats.resolved) ?? 0}%`}
            caption={`${chats.resolvedByAi.toLocaleString('es-AR')} sin intervención humana`}
            change={describeChange(chats.resolvedByAi, chats.previous.resolvedByAi)}
          />,
          <ReportStat
            key='ai-derived'
            label='Derivados por la IA'
            value={`${percentage(chats.derivedByAi, chats.resolved) ?? 0}%`}
            caption={`${chats.derivedByAi.toLocaleString('es-AR')} con ticket de la IA · gestionó el ${
              percentage(chats.resolvedByAi + chats.derivedByAi, chats.resolved) ?? 0
            }% en total`}
            change={describeChange(chats.derivedByAi, chats.previous.derivedByAi)}
          />
        ]
      : []),
    ...(tickets
      ? [
          <ReportStat
            key='created'
            label='Tickets creados'
            value={tickets.created.toLocaleString('es-AR')}
            change={describeChange(tickets.created, tickets.previous.created)}
            lowerIsBetter
          />,
          <ReportStat
            key='tickets-resolved'
            label='Tickets resueltos'
            value={tickets.resolved.toLocaleString('es-AR')}
            change={describeChange(tickets.resolved, tickets.previous.resolved)}
          />
        ]
      : [])
  ]
  const sizes = cardGridSizes(stats.length)

  return (
    <ReportShell
      moduleName='Soporte Técnico'
      month={month}
      onMonthChange={setMonth}
      backHref='/dashboard/technical-service'
      isReady={isReady}
      isPartial={month === currentMonthKey()}
    >
      {!data ? (
        <DashboardStatus isLoading={summary.isLoading} error={summary.error} onRetry={summary.reload} />
      ) : (
        <Grid container spacing={5}>
          {!chats && !tickets && (
            <Grid size={12}>
              <Alert severity='info'>No tenés permisos para ver chats ni tickets de Soporte Técnico.</Alert>
            </Grid>
          )}
          {impact.data && (
            <Grid size={12}>
              <AiImpactCard summary={impact.data} area='TECHNICAL_SERVICE' comparison={COMPARISON} />
            </Grid>
          )}
          {stats.map((stat, index) => (
            <Grid key={stat.key} size={sizes[index]}>
              {stat}
            </Grid>
          ))}
          {perf?.responseTimes && (
            <Grid size={12}>
              <ResponseTimesCard
                responseTimes={perf.responseTimes}
                targetSeconds={perf.humanTargetSeconds}
                comparison={COMPARISON}
              />
            </Grid>
          )}
          {perf?.resolution && (
            <Grid size={{ xs: 12, md: tickets ? 5 : 12 }}>
              <ResolutionTimesCard resolution={perf.resolution} comparison={COMPARISON} />
            </Grid>
          )}
          {tickets && (
            <Grid size={{ xs: 12, md: perf?.resolution ? 7 : 12 }}>
              <TicketsByReasonCard byReason={tickets.byReason} periodLabel={monthLabel(month)} />
            </Grid>
          )}
          {perf?.demand && (
            <Grid size={12}>
              <DemandHeatmapCard demand={perf.demand} workHours={perf.workHours} periodLabel={monthLabel(month)} />
            </Grid>
          )}
        </Grid>
      )}
    </ReportShell>
  )
}

export default TechnicalReportView
