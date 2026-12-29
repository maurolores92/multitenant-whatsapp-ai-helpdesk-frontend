// ** MUI Imports
import Grid from '@mui/material/Grid'

// ** Custom Components
import CardStatsHorizontalWithDetails from 'src/@core/components/card-statistics/card-stats-horizontal-with-details'

// ** Helpers
import { formatAmount } from 'src/views/apps/collections/debtorFormatters'
import { countVisits } from './visitFormatters'

interface Props {
  counts: ReturnType<typeof countVisits>
}

const visitsLabel = (count: number) => (count === 1 ? '1 visita' : `${count} visitas`)

/** Resumen superior de la agenda: visitas de hoy, próximas, atrasadas y lo cobrado en el mes. */
const CollectionVisitsStatsCards = ({ counts }: Props) => {
  const cards = [
    {
      stats: counts.today.toLocaleString('es-AR'),
      trendDiff: 'Hoy',
      title: 'Visitas de hoy',
      subtitle: 'Para salir a cobrar hoy',
      color: 'primary',
      icon: 'tabler:calendar-event'
    },
    {
      stats: counts.upcoming.toLocaleString('es-AR'),
      trendDiff: 'Próximas',
      title: 'Próximas visitas',
      subtitle: 'Programadas desde mañana',
      color: 'info',
      icon: 'tabler:calendar-time'
    },
    {
      stats: counts.overdue.toLocaleString('es-AR'),
      trendDiff: 'Atrasadas',
      title: 'Sin cerrar',
      subtitle: 'Pasó el día y siguen programadas',
      color: counts.overdue > 0 ? 'error' : 'secondary',
      icon: 'tabler:alert-triangle'
    },
    {
      stats: formatAmount(counts.collectedAmount),
      trendDiff: visitsLabel(counts.collectedCount),
      title: 'Cobrado este mes',
      subtitle: 'Visitas marcadas como cobradas',
      color: 'success',
      icon: 'tabler:cash'
    }
  ] as const

  return (
    <>
      {cards.map(card => (
        <Grid key={card.title} size={{ xs: 12, sm: 6, lg: 3 }}>
          <CardStatsHorizontalWithDetails
            stats={card.stats}
            trend='positive'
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

export default CollectionVisitsStatsCards
