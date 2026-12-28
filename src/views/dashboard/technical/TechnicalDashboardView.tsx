// ** MUI Imports
import Grid from '@mui/material/Grid'
import Alert from '@mui/material/Alert'

// ** Shared
import DashboardHeader, { HeaderAction } from '../shared/DashboardHeader'
import DashboardStatus from '../shared/DashboardStatus'
import AttentionAlerts from '../shared/AttentionAlerts'
import { buildLineAlerts } from '../shared/lineAlerts'
import { useDashboardSummary } from '../shared/useDashboardSummary'
import { useDashboardPeriod } from '../shared/useDashboardPeriod'
import { comparisonLabel, periodLabel } from '../shared/period'
import PeriodSelector from '../shared/PeriodSelector'
import AiImpactCard from '../shared/impact/AiImpactCard'
import { AiImpactSummary } from '../shared/impact/types'

// ** Subcomponents & Types
import TechnicalMetrics from './TechnicalMetrics'
import WaitingChatsCard from './WaitingChatsCard'
import ConversationsChartCard from './ConversationsChartCard'
import TicketsByReasonCard from './TicketsByReasonCard'
import TicketListCard from './TicketListCard'
import { TechnicalDashboardSummary } from './types'
import ResponseTimesCard from './performance/ResponseTimesCard'
import ResolutionTimesCard from './performance/ResolutionTimesCard'
import DemandHeatmapCard from './performance/DemandHeatmapCard'
import { TechnicalPerformance } from './performance/types'

/** Dashboard del módulo Soporte Técnico: chats con IA, derivaciones y tickets. */
const TechnicalDashboardView = () => {
  const { period, setPeriod, withPeriod } = useDashboardPeriod()
  const { data, isLoading, error, reload } = useDashboardSummary<TechnicalDashboardSummary>(
    withPeriod('/dashboard/technical-service')
  )
  const impact = useDashboardSummary<AiImpactSummary>(withPeriod('/dashboard/impact'))
  const performance = useDashboardSummary<TechnicalPerformance>(withPeriod('/dashboard/technical-service/performance'))
  const comparison = comparisonLabel(period)
  const perf = performance.data

  const refresh = () => {
    void reload()
    void impact.reload()
    void performance.reload()
  }

  const alerts = buildLineAlerts(data?.lines ?? null, { expectsAi: true })

  const actions: HeaderAction[] = [
    ...(data?.chats ? [{ label: 'Chats', href: '/chat/technical', icon: 'tabler:brand-whatsapp' }] : []),
    ...(data?.tickets ? [{ label: 'Tickets', href: '/tickets', icon: 'tabler:ticket' }] : []),
    { label: 'Informe mensual', href: '/dashboard/report/technical-service', icon: 'tabler:file-type-pdf' }
  ]

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <DashboardHeader
          title='Dashboard Soporte Técnico'
          subtitle='Chats con IA, derivaciones a personas y tickets'
          icon='tabler:headset'
          color='warning'
          updatedAt={data?.generatedAt}
          isLoading={isLoading}
          onRefresh={refresh}
          actions={actions}
          periodSelector={<PeriodSelector value={period} onChange={setPeriod} />}
        />
      </Grid>

      {!data ? (
        <Grid size={12}>
          <DashboardStatus isLoading={isLoading} error={error} onRetry={reload} />
        </Grid>
      ) : (
        <>
          {alerts.length > 0 && (
            <Grid size={12}>
              <AttentionAlerts alerts={alerts} />
            </Grid>
          )}
          {!data.chats && !data.tickets && (
            <Grid size={12}>
              <Alert severity='info'>No tenés permisos para ver chats ni tickets de Soporte Técnico.</Alert>
            </Grid>
          )}
          {impact.data && (
            <Grid size={12}>
              <AiImpactCard summary={impact.data} area='TECHNICAL_SERVICE' comparison={comparison} />
            </Grid>
          )}
          <TechnicalMetrics
            chats={data.chats}
            tickets={data.tickets}
            periodLabel={periodLabel(period)}
            comparison={comparison}
          />
          {perf?.responseTimes && (
            <Grid size={{ xs: 12, md: perf.resolution ? 8 : 12 }}>
              <ResponseTimesCard
                responseTimes={perf.responseTimes}
                targetSeconds={perf.humanTargetSeconds}
                comparison={comparison}
              />
            </Grid>
          )}
          {perf?.resolution && (
            <Grid size={{ xs: 12, md: perf.responseTimes ? 4 : 12 }}>
              <ResolutionTimesCard resolution={perf.resolution} comparison={comparison} />
            </Grid>
          )}
          {data.chats && (
            <>
              <Grid size={{ xs: 12, md: 5 }}>
                <WaitingChatsCard chats={data.chats.waiting} />
              </Grid>
              <Grid size={{ xs: 12, md: 7 }}>
                <ConversationsChartCard series={data.chats.series} />
              </Grid>
            </>
          )}
          {perf?.demand && (
            <Grid size={12}>
              <DemandHeatmapCard demand={perf.demand} workHours={perf.workHours} periodLabel={periodLabel(period)} />
            </Grid>
          )}
          {data.tickets && (
            <>
              <Grid size={{ xs: 12, md: 6 }}>
                <TicketListCard
                  title='Tickets urgentes'
                  subheader='Prioridad crítica o alta sin resolver'
                  tickets={data.tickets.urgent}
                  emptyText='No hay tickets urgentes pendientes.'
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TicketsByReasonCard byReason={data.tickets.byReason} periodLabel={periodLabel(period)} />
              </Grid>
              <Grid size={12}>
                <TicketListCard
                  title='Últimos tickets'
                  subheader='Los más recientes de Soporte Técnico'
                  tickets={data.tickets.recent}
                  emptyText='Todavía no hay tickets.'
                />
              </Grid>
            </>
          )}
        </>
      )}
    </Grid>
  )
}

export default TechnicalDashboardView
