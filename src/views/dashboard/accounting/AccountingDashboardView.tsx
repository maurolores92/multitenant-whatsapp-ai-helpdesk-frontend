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

// ** Subcomponents & Types
import AccountingMetrics from './AccountingMetrics'
import CampaignStatusCard from './CampaignStatusCard'
import RepliesByLevelCard from './RepliesByLevelCard'
import AccountingClientListCard from './AccountingClientListCard'
import { AccountingDashboardSummary } from './types'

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

/** Dashboard del módulo Contadores: campaña mensual de pedido de contadores y respuestas. */
const AccountingDashboardView = () => {
  const { data, isLoading, error, reload } = useDashboardSummary<AccountingDashboardSummary>('/dashboard/accounting')
  const campaign = data?.campaign
  const alerts = data ? buildAlerts(data) : []

  const actions: HeaderAction[] = [
    ...(campaign ? [{ label: 'Clientes', href: '/accounting-clients', icon: 'tabler:address-book' }] : []),
    ...(data?.chats ? [{ label: 'Chats', href: '/chat', icon: 'tabler:brand-whatsapp' }] : [])
  ]

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <DashboardHeader
          title='Dashboard Contadores'
          subtitle='Pedido mensual de contadores de páginas'
          icon='tabler:calculator'
          color='info'
          updatedAt={data?.generatedAt}
          isLoading={isLoading}
          onRefresh={reload}
          actions={actions}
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
          <AccountingMetrics campaign={campaign ?? null} chats={data.chats} />
          {campaign && (
            <>
              <Grid size={{ xs: 12, md: 6 }}>
                <CampaignStatusCard status={campaign.status} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <RepliesByLevelCard
                  repliesByLevel={campaign.repliesByLevel}
                  importedCount={campaign.clients.repliedImported}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <AccountingClientListCard
                  title='Clientes para llamar'
                  subheader={
                    campaign.status.phase === 'FINISHED'
                      ? 'La campaña terminó y no respondieron: conviene llamarlos'
                      : 'Los que más mensajes recibieron sin responder'
                  }
                  clients={campaign.toCall}
                  variant='to-call'
                  emptyText='No hay clientes con mensajes sin responder.'
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <AccountingClientListCard
                  title='Respondieron hoy'
                  subheader='Respuestas recibidas hoy por WhatsApp'
                  clients={campaign.repliedToday}
                  variant='replied'
                  emptyText='Todavía nadie respondió hoy por WhatsApp.'
                />
              </Grid>
            </>
          )}
        </>
      )}
    </Grid>
  )
}

export default AccountingDashboardView
