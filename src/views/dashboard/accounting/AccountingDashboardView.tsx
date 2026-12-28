// ** MUI Imports
import Grid from '@mui/material/Grid'
import Alert from '@mui/material/Alert'

// ** Shared
import DashboardHeader, { HeaderAction } from '../shared/DashboardHeader'
import DashboardStatus from '../shared/DashboardStatus'
import AttentionAlerts from '../shared/AttentionAlerts'
import { buildLineAlerts } from '../shared/lineAlerts'
import { useDashboardSummary } from '../shared/useDashboardSummary'
import { DashboardAlert } from '../shared/types'
import { useDashboardPeriod } from '../shared/useDashboardPeriod'
import { comparisonLabel } from '../shared/period'
import PeriodSelector from '../shared/PeriodSelector'
import AiImpactCard from '../shared/impact/AiImpactCard'
import { AiImpactSummary } from '../shared/impact/types'

// ** Subcomponents & Types
import AccountingMetrics from './AccountingMetrics'
import CampaignStatusCard from './CampaignStatusCard'
import RepliesByLevelCard from './RepliesByLevelCard'
import AccountingClientListCard from './AccountingClientListCard'
import CollectionCurveCard from './CollectionCurveCard'
import { AccountingDashboardSummary } from './types'
import PrintedPagesCard from './PrintedPagesCard'
import { AccountingPagesResponse } from './printedPages'

const buildAlerts = (data: AccountingDashboardSummary): DashboardAlert[] => [
  ...buildLineAlerts(data.lines, { expectsAi: false }),
  ...(data.campaign?.status.hasError
    ? [
        {
          key: 'campaign-error',
          severity: 'error' as const,
          message: 'El último envío programado falló: revisá el detalle en "Campaña del mes".'
        }
      ]
    : [])
]

/**
 * Dashboard del módulo Contadores. El ahorro de la IA es del período elegido; la recolección de
 * contadores es siempre del ciclo del mes en curso.
 */
const AccountingDashboardView = () => {
  const { period, setPeriod, withPeriod } = useDashboardPeriod()
  const { data, isLoading, error, reload } = useDashboardSummary<AccountingDashboardSummary>('/dashboard/accounting')
  const impact = useDashboardSummary<AiImpactSummary>(withPeriod('/dashboard/impact'))
  const pages = useDashboardSummary<AccountingPagesResponse>('/dashboard/accounting/pages')

  const refresh = () => {
    void reload()
    void impact.reload()
    void pages.reload()
  }
  const campaign = data?.campaign
  const alerts = data ? buildAlerts(data) : []

  const actions: HeaderAction[] = [
    ...(campaign ? [{ label: 'Clientes', href: '/accounting-clients', icon: 'tabler:address-book' }] : []),
    ...(data?.chats ? [{ label: 'Chats', href: '/chat/accounting', icon: 'tabler:brand-whatsapp' }] : []),
    ...(campaign
      ? [{ label: 'Informe mensual', href: '/dashboard/report/accounting', icon: 'tabler:file-type-pdf' }]
      : [])
  ]

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <DashboardHeader
          title='Dashboard Contadores'
          subtitle='Recolección mensual de contadores de páginas'
          icon='tabler:calculator'
          color='info'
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
          {!campaign && !data.chats && (
            <Grid size={12}>
              <Alert severity='info'>No tenés permisos para ver clientes ni chats de Contadores.</Alert>
            </Grid>
          )}
          {impact.data && (
            <Grid size={12}>
              <AiImpactCard summary={impact.data} area='ACCOUNTING' comparison={comparisonLabel(period)} />
            </Grid>
          )}
          <AccountingMetrics campaign={campaign ?? null} chats={data.chats} />
          {campaign && (
            <>
              <Grid size={{ xs: 12, md: 7 }}>
                <CollectionCurveCard curve={campaign.collectionCurve} activeClients={campaign.clients.active} />
              </Grid>
              <Grid size={{ xs: 12, md: 5 }}>
                <CampaignStatusCard status={campaign.status} />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <AccountingClientListCard
                  title='Clientes para llamar'
                  subheader={
                    campaign.status.phase === 'FINISHED'
                      ? 'La campaña terminó y no mandaron el contador'
                      : 'Los que más mensajes recibieron sin mandar el contador'
                  }
                  clients={campaign.toCall}
                  variant='to-call'
                  emptyText='No hay clientes con mensajes sin contador.'
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <AccountingClientListCard
                  title='Contadores de hoy'
                  subheader='Clientes que mandaron su contador hoy'
                  clients={campaign.receivedToday}
                  variant='received'
                  emptyText='Todavía nadie mandó su contador hoy.'
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <RepliesByLevelCard
                  repliesByLevel={campaign.repliesByLevel}
                  importedCount={campaign.clients.repliedImported}
                />
              </Grid>
            </>
          )}
          {pages.data?.pages && (
            <Grid size={12}>
              <PrintedPagesCard pages={pages.data.pages} />
            </Grid>
          )}
        </>
      )}
    </Grid>
  )
}

export default AccountingDashboardView
