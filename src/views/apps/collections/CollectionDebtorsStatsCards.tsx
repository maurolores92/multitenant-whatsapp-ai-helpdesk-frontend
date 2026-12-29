// ** MUI Imports
import Grid from '@mui/material/Grid'

// ** Custom Components
import CardStatsHorizontalWithDetails from 'src/@core/components/card-statistics/card-stats-horizontal-with-details'

// ** Helpers & Types
import { CollectionDebtorsList } from './types'
import { COMPANY_COLORS, formatAmount, formatSyncedAt } from './debtorFormatters'

interface Props {
  totals: CollectionDebtorsList['totals']
  syncedAt: CollectionDebtorsList['syncedAt']
  debtorsCount: number
}

/** Resumen superior de Clientes con deuda: deuda total, de HC, de BK y cantidad de clientes. */
const CollectionDebtorsStatsCards = ({ totals, syncedAt, debtorsCount }: Props) => {
  const cards = [
    {
      stats: formatAmount(totals.total),
      trendDiff: 'HC + BK',
      title: 'Deuda total',
      subtitle: 'Saldo pendiente de cobro',
      color: 'error',
      icon: 'tabler:cash'
    },
    {
      stats: formatAmount(totals.hc),
      trendDiff: 'HC',
      title: 'Deuda HC',
      subtitle: formatSyncedAt(syncedAt.hc),
      color: COMPANY_COLORS.HC,
      icon: 'tabler:building'
    },
    {
      stats: formatAmount(totals.bk),
      trendDiff: 'BK',
      title: 'Deuda BK',
      subtitle: formatSyncedAt(syncedAt.bk),
      color: COMPANY_COLORS.BK,
      icon: 'tabler:building-warehouse'
    },
    {
      stats: debtorsCount.toLocaleString('es-AR'),
      trendDiff: 'Clientes',
      title: 'Clientes con deuda',
      subtitle: 'En HC, en BK o en las dos',
      color: 'info',
      icon: 'tabler:users'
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

export default CollectionDebtorsStatsCards
