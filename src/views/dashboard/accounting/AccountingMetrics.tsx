// ** MUI Imports
import Grid from '@mui/material/Grid'

// ** Subcomponents & Helpers
import MetricCard from '../shared/MetricCard'
import { percentage } from '../shared/dashboardFormatters'
import { cardGridSizes } from '../shared/gridLayout'
import { AccountingDashboardSummary } from './types'

type Props = Pick<AccountingDashboardSummary, 'campaign' | 'chats'>

/** Indicadores del ciclo de este mes: contadores recibidos, por revisar y pendientes. */
const AccountingMetrics = ({ campaign, chats }: Props) => {
  const cards = []

  if (campaign) {
    const { clients } = campaign
    const receivedRate = percentage(clients.received, clients.active)
    cards.push(
      <MetricCard
        key='received'
        title='Contadores recibidos (mes)'
        value={receivedRate === null ? '—' : `${receivedRate}%`}
        caption={`${clients.received} de ${clients.active} clientes activos`}
        icon='tabler:circle-check'
        color='success'
      />,
      <MetricCard
        key='review'
        title='Por revisar'
        value={clients.toReview}
        caption='Fotos y contadores dudosos para confirmar'
        icon='tabler:eye-check'
        color='info'
      />,
      <MetricCard
        key='pending'
        title='Faltan'
        value={clients.pending}
        caption={`No reciben mensajes: ${clients.inactive} pausados · ${clients.optedOut} dados de baja`}
        icon='tabler:clock-hour-4'
        color='warning'
      />,
      <MetricCard
        key='today'
        title='Recibidos hoy'
        value={campaign.receivedTodayCount}
        caption='Clientes que mandaron su contador hoy'
        icon='tabler:calendar-check'
        color='primary'
      />
    )
  }

  if (chats) {
    cards.push(
      <MetricCard
        key='chats'
        title='Chats abiertos'
        value={chats.open}
        caption='Conversaciones de Contadores sin cerrar'
        icon='tabler:brand-whatsapp'
        color='secondary'
      />
    )
  }

  const sizes = cardGridSizes(cards.length)

  return (
    <>
      {cards.map((card, index) => (
        <Grid key={card.key} size={sizes[index]}>
          {card}
        </Grid>
      ))}
    </>
  )
}

export default AccountingMetrics
