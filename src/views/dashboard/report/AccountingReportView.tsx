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
import CollectionCurveCard from '../accounting/CollectionCurveCard'

// ** Report
import ReportShell from './ReportShell'
import ReportStat from './ReportStat'
import { CounterSourcesCard, MissingClientsCard, TopPrintersCard } from './AccountingReportTables'
import { useReportMonth } from './useReportMonth'
import { reportPeriodQuery } from './reportMonth'
import { AccountingReportResponse } from './types'

const NUMBER = new Intl.NumberFormat('es-AR')

/** Cuatro indicadores fijos: una fila completa en escritorio, de a dos en tablet */
const STAT_SIZES = cardGridSizes(4)

/** Informe mensual de Contadores: impacto de la IA, recolección, páginas impresas y quiénes faltan. */
const AccountingReportView = () => {
  const { month, setMonth, withMonth, isReady: routerReady } = useReportMonth()
  const impact = useDashboardSummary<AiImpactSummary>(withMonth('/dashboard/impact'))
  const response = useDashboardSummary<AccountingReportResponse>(
    routerReady ? `/dashboard/accounting/report?${reportPeriodQuery(month)}` : null
  )

  const report = response.data?.report
  const automatic = report ? report.bySource.WHATSAPP + report.bySource.AI_PHOTO : 0

  return (
    <ReportShell
      moduleName='Contadores'
      month={month}
      onMonthChange={setMonth}
      backHref='/dashboard/accounting'
      isReady={Boolean(response.data && impact.data)}
      isPartial={Boolean(report?.isPartial)}
    >
      {!response.data ? (
        <DashboardStatus isLoading={response.isLoading} error={response.error} onRetry={response.reload} />
      ) : !report ? (
        <Alert severity='info'>No tenés permisos para ver los clientes contadores.</Alert>
      ) : (
        <Grid container spacing={5}>
          {impact.data && (
            <Grid size={12}>
              <AiImpactCard summary={impact.data} area='ACCOUNTING' comparison='vs. el mes anterior' />
            </Grid>
          )}
          <Grid size={STAT_SIZES[0]}>
            <ReportStat
              label='Contadores recibidos'
              value={`${percentage(report.received, report.activeClients) ?? 0}%`}
              caption={`${NUMBER.format(report.received)} de ${NUMBER.format(report.activeClients)} clientes activos`}
              change={describeChange(report.received, report.previousReceived)}
            />
          </Grid>
          <Grid size={STAT_SIZES[1]}>
            <ReportStat
              label='Recibidos sin operador'
              value={`${percentage(automatic, report.received) ?? 0}%`}
              caption='Por WhatsApp o leídos de una foto por la IA'
            />
          </Grid>
          <Grid size={STAT_SIZES[2]}>
            <ReportStat
              label='Mensajes enviados'
              value={NUMBER.format(report.messages.current)}
              caption='Recordatorios y respuestas automáticas'
              change={describeChange(report.messages.current, report.messages.previous)}
            />
          </Grid>
          <Grid size={STAT_SIZES[3]}>
            <ReportStat
              label='Páginas impresas'
              value={NUMBER.format(report.pages.pages)}
              caption={`De ${NUMBER.format(report.pages.clients)} clientes con contador en los dos meses`}
              change={describeChange(report.pages.pages, report.pages.previousPages)}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 7 }}>
            <CollectionCurveCard curve={report.collectionCurve} activeClients={report.activeClients} />
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <CounterSourcesCard report={report} />
          </Grid>
          <Grid size={12}>
            <TopPrintersCard report={report} />
          </Grid>
          <Grid size={12}>
            <MissingClientsCard report={report} />
          </Grid>
        </Grid>
      )}
    </ReportShell>
  )
}

export default AccountingReportView
