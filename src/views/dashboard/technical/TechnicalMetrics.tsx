// ** MUI Imports
import Grid from '@mui/material/Grid'

// ** Subcomponents & Helpers
import MetricCard from '../shared/MetricCard'
import { percentage } from '../shared/dashboardFormatters'
import { sumValues, TechnicalDashboardSummary } from './types'

type Props = Pick<TechnicalDashboardSummary, 'chats' | 'tickets'>

/** Indicadores principales de Soporte Técnico (solo los de las secciones habilitadas). */
const TechnicalMetrics = ({ chats, tickets }: Props) => {
  const cards = []

  if (chats) {
    const aiRate = percentage(chats.resolvedByAiThisMonth, chats.resolvedThisMonth)
    cards.push(
      <MetricCard
        key='open-chats'
        title='Chats en curso'
        value={sumValues(chats.open)}
        caption={`${chats.open.BOT_HANDLING ?? 0} con IA · ${chats.open.WAITING_AGENT ?? 0} esperando · ${
          chats.open.AGENT_HANDLING ?? 0
        } con operador`}
        icon='tabler:brand-whatsapp'
        color='success'
      />,
      <MetricCard
        key='ai-rate'
        title='Resueltos por la IA (mes)'
        value={aiRate === null ? '—' : `${aiRate}%`}
        caption={`${chats.resolvedByAiThisMonth} de ${chats.resolvedThisMonth} chats cerrados sin intervención humana`}
        icon='tabler:robot'
        color='info'
      />
    )
  }

  if (tickets) {
    cards.push(
      <MetricCard
        key='open-tickets'
        title='Tickets abiertos'
        value={sumValues(tickets.open)}
        caption={`${tickets.createdThisMonth} creados este mes`}
        icon='tabler:ticket'
        color='warning'
      />,
      <MetricCard
        key='resolved-tickets'
        title='Tickets resueltos (mes)'
        value={tickets.resolvedThisMonth}
        caption='Cerrados desde el día 1'
        icon='tabler:circle-check'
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

export default TechnicalMetrics
