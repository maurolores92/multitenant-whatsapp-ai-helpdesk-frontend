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

// ** Types
import { CollectionsDashboardSummary } from './types'

const PENDING = '—'
const PENDING_CAPTION = 'Disponible al sincronizar los estados de cuenta'

/**
 * Dashboard del módulo Cobranzas. Por ahora muestra la línea y los chats en espera; la cartera
 * (deuda, clientes con deuda y recupero) llega con la sincronización de estados de cuenta del ERP.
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
    { title: 'Deuda vencida', value: PENDING, caption: PENDING_CAPTION, icon: 'tabler:cash', color: 'error' as const },
    {
      title: 'Clientes con deuda',
      value: PENDING,
      caption: PENDING_CAPTION,
      icon: 'tabler:users',
      color: 'warning' as const
    },
    {
      title: 'Recuperado',
      value: PENDING,
      caption: 'Cobrado en el mes después de una gestión',
      icon: 'tabler:pig-money',
      color: 'success' as const
    },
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
  const sizes = cardGridSizes(cards.length, 4)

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
              El módulo está en preparación: la deuda de cada cliente llega cuando se conecte la sincronización de
              estados de cuenta con el ERP, y la IA empieza a gestionar cobros cuando estén definidas las reglas.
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
