// ** MUI Imports
import Grid from '@mui/material/Grid'

// ** Custom Components
import CardStatsHorizontalWithDetails from 'src/@core/components/card-statistics/card-stats-horizontal-with-details'

interface Counts {
  total: number
  pending: number
  inProgress: number
  resolved: number
}

/** Resumen superior simplificado para la pantalla de Insumos. */
const SuppliesTicketsStatsCards = ({ counts }: { counts: Counts }) => {
  const cards = [
    {
      stats: counts.total,
      trend: 'positive',
      trendDiff: 'Total',
      title: 'Pedidos de Insumos',
      subtitle: 'Generados por IA WhatsApp',
      color: 'primary',
      icon: 'tabler:package'
    },
    {
      stats: counts.pending,
      trend: 'negative',
      trendDiff: 'Nuevos',
      title: 'Pendientes',
      subtitle: 'Sin gestión iniciada',
      color: 'warning',
      icon: 'tabler:clock'
    },
    {
      stats: counts.inProgress,
      trend: 'positive',
      trendDiff: 'Activos',
      title: 'En Gestión',
      subtitle: 'Cotización / preparación',
      color: 'info',
      icon: 'tabler:shopping-cart'
    },
    {
      stats: counts.resolved,
      trend: 'positive',
      trendDiff: 'Listos',
      title: 'Resueltos',
      subtitle: 'Pedidos cerrados',
      color: 'success',
      icon: 'tabler:circle-check'
    }
  ] as const

  return (
    <>
      {cards.map(card => (
        <Grid key={card.title} size={{ xs: 12, sm: 6, md: 3 }}>
          <CardStatsHorizontalWithDetails
            stats={String(card.stats)}
            trend={card.trend}
            trendDiff={card.trendDiff}
            title={card.title}
            subtitle={card.subtitle}
            avatarColor={card.color}
            icon={card.icon}
          />
        </Grid>
      ))}
    </>
  )
}

export default SuppliesTicketsStatsCards
