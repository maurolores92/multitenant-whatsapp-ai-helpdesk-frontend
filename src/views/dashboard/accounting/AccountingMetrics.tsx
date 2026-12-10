// ** MUI Imports
import Grid from '@mui/material/Grid'

// ** Subcomponents & Helpers
import MetricCard from '../shared/MetricCard'
import { percentage } from '../shared/dashboardFormatters'
import { AccountingDashboardSummary } from './types'

type Props = Pick<AccountingDashboardSummary, 'campaign' | 'chats'>

/** Indicadores de la campaña del mes y de los chats de Contadores. */
const AccountingMetrics = ({ campaign, chats }: Props) => {
  const cards = []

  if (campaign) {
    const { clients } = campaign
    const repliedRate = percentage(clients.replied, clients.active)
    cards.push(
      <MetricCard
        key='replied'
        title='Respondieron este mes'
        value={repliedRate === null ? '—' : `${repliedRate}%`}
        caption={`${clients.replied} de ${clients.active} activos · ${clients.repliedViaWhatsApp} por WhatsApp, ${clients.repliedImported} del Excel`}
        icon='tabler:user-check'
        color='success'
      />,
      <MetricCard
        key='pending'
        title='Sin respuesta'
        value={clients.pending}
        caption={`No reciben mensajes: ${clients.inactive} desactivados · ${clients.optedOut ?? 0} dados de baja`}
        icon='tabler:clock-hour-4'
        color='warning'
      />,
      <MetricCard
        key='today'
        title='Respuestas de hoy'
        value={campaign.repliedTodayCount}
        caption='Recibidas por WhatsApp'
        icon='tabler:send'
        color='info'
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
        color='primary'
      />
    )
  }

  return (
    <>
      {cards.map(card => (
        <Grid key={card.key} size={{ xs: 12, sm: 6, md: 12 / Math.max(cards.length, 1) }}>
          {card}
        </Grid>
      ))}
    </>
  )
}

export default AccountingMetrics
