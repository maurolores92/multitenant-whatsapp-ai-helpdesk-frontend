// ** MUI Imports
import Grid from '@mui/material/Grid'
import Alert from '@mui/material/Alert'

// ** Shared
import DashboardHeader, { HeaderAction } from '../shared/DashboardHeader'
import DashboardStatus from '../shared/DashboardStatus'
import AttentionAlerts from '../shared/AttentionAlerts'
import MetricCard from '../shared/MetricCard'
import { buildLineAlerts } from '../shared/lineAlerts'
import { cardGridSizes } from '../shared/gridLayout'
import { useDashboardSummary } from '../shared/useDashboardSummary'

// ** Types & Helpers
import { CollectionsDashboardSummary, CollectionsPortfolio } from './types'
import { formatAmount } from 'src/views/apps/collections/debtorFormatters'

const syncCaption = (value: string | null) =>
  value ? `Actualizado el ${new Date(value).toLocaleDateString('es-AR')}` : 'Todavía no se sincronizó'

const portfolioCards = (portfolio: CollectionsPortfolio) => [
  {
    title: 'Deuda total',
    value: formatAmount(portfolio.totalBalance),
    caption: 'HC + BK',
    icon: 'tabler:cash',
    color: 'error' as const
  },
  {
    title: 'Deuda HC',
    value: formatAmount(portfolio.hcBalance),
    caption: syncCaption(portfolio.syncedAt.hc),
    icon: 'tabler:building',
    color: 'warning' as const
  },
  {
    title: 'Deuda BK',
    value: formatAmount(portfolio.bkBalance),
    caption: syncCaption(portfolio.syncedAt.bk),
    icon: 'tabler:building-warehouse',
    color: 'warning' as const
  },
  {
    title: 'Clientes con deuda',
    value: portfolio.debtorsCount.toLocaleString('es-AR'),
    caption: 'En HC, en BK o en las dos',
    icon: 'tabler:users',
    color: 'primary' as const
  }
]

/**
 * Dashboard del módulo Cobranzas: la línea, los chats en espera y la cartera (deuda de HC y BK por
 * separado), tomada de la copia diaria de los estados de cuenta del ERP.
 */
const CollectionsDashboardView = () => {
  const { data, isLoading, error, reload } = useDashboardSummary<CollectionsDashboardSummary>('/dashboard/collections')

  // La IA de Cobranzas todavía no se activa: no se avisa que esté apagada
  const alerts = data ? buildLineAlerts(data.lines, { expectsAi: false }) : []

  const actions: HeaderAction[] = [
    { label: 'Clientes con deuda', href: '/collections-debtors', icon: 'tabler:receipt-2' },
    ...(data?.chats ? [{ label: 'Chats', href: '/chat/collections', icon: 'tabler:brand-whatsapp' }] : [])
  ]

  const cards = [
    ...(data?.portfolio ? portfolioCards(data.portfolio) : []),
    ...(data?.chats
      ? [
          {
            title: 'Chats en espera',
            value: data.chats.waiting,
            caption: 'Esperando que los atienda una persona',
            icon: 'tabler:message-2-dollar',
            color: 'info' as const
          }
        ]
      : [])
  ]
  const sizes = cardGridSizes(cards.length, 5)

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <DashboardHeader
          title='Dashboard Cobranzas'
          subtitle='Gestión de cobro a clientes con deuda'
          icon='tabler:cash'
          color='success'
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
          <Grid size={12}>
            <Alert severity='info'>
              La IA todavía no gestiona cobros: se activa cuando estén definidas la plantilla de aviso de deuda y las
              reglas de cobranza. Por ahora los chats los atiende el equipo.
            </Alert>
          </Grid>
          {cards.map((card, index) => (
            <Grid key={card.title} size={sizes[index]}>
              <MetricCard {...card} />
            </Grid>
          ))}
        </>
      )}
    </Grid>
  )
}

export default CollectionsDashboardView
