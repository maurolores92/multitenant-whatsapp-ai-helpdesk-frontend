// ** MUI Imports
import Grid from '@mui/material/Grid'

// ** Custom Components
import CardStatsHorizontalWithDetails from 'src/@core/components/card-statistics/card-stats-horizontal-with-details'

// ** Types
import { TicketFiltersState } from './hooks/useTicketFilters'

/** Resumen superior de Tickets: total, visitas, taller/repuestos y remotos. */
const TicketsStatsCards = ({ counts }: { counts: TicketFiltersState['counts'] }) => {
  const cards = [
    {
      stats: counts.total,
      trend: 'positive',
      trendDiff: 'Total',
      title: 'Tickets & Órdenes',
      subtitle: `${counts.pending} abiertos / en curso`,
      color: 'primary',
      icon: 'tabler:ticket'
    },
    {
      stats: counts.onsite,
      trend: 'negative',
      trendDiff: 'Calle',
      title: 'Visitas Presenciales',
      subtitle: 'Técnico en domicilio cliente',
      color: 'warning',
      icon: 'tabler:map-pin'
    },
    {
      stats: counts.workshopParts,
      trend: 'negative',
      trendDiff: 'Taller',
      title: 'Taller / Repuestos',
      subtitle: 'Esperando repuesto o banco',
      color: 'error',
      icon: 'tabler:tools'
    },
    {
      stats: counts.remote,
      trend: 'positive',
      trendDiff: 'WhatsApp',
      title: 'Soporte Remoto',
      subtitle: 'Resolución por WhatsApp',
      color: 'success',
      icon: 'tabler:brand-whatsapp'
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

export default TicketsStatsCards
