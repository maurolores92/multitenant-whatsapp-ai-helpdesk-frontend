// ** MUI Imports
import Grid from '@mui/material/Grid'

// ** Subcomponents & Helpers
import MetricCard from '../shared/MetricCard'
import { percentage } from '../shared/dashboardFormatters'
import { describeChange } from '../shared/period'
import { sumValues, TechnicalDashboardSummary } from './types'

type Props = Pick<TechnicalDashboardSummary, 'chats' | 'tickets'> & {

  /** "Este mes", "Mes anterior"... */
  periodLabel: string
  comparison: string
}

/** Indicadores principales de Soporte Técnico (solo los de las secciones habilitadas). */
const TechnicalMetrics = ({ chats, tickets, periodLabel, comparison }: Props) => {
  const cards = []

  if (chats) {
    const aiRate = percentage(chats.resolvedByAi, chats.resolved)
    const previousAiRate = percentage(chats.previous.resolvedByAi, chats.previous.resolved)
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
        title={`Resueltos por la IA · ${periodLabel}`}
        value={aiRate === null ? '—' : `${aiRate}%`}
        caption={`${chats.resolvedByAi} de ${chats.resolved} chats cerrados sin intervención humana`}
        icon='tabler:robot'
        color='info'
        change={aiRate !== null && previousAiRate !== null ? describeChange(aiRate, previousAiRate) : undefined}
        comparison={comparison}
      />
    )
  }

  if (tickets) {
    cards.push(
      <MetricCard
        key='open-tickets'
        title='Tickets abiertos'
        value={sumValues(tickets.open)}
        caption={`${tickets.created} creados · ${periodLabel.toLowerCase()}`}
        icon='tabler:ticket'
        color='warning'
      />,
      <MetricCard
        key='resolved-tickets'
        title={`Tickets resueltos · ${periodLabel}`}
        value={tickets.resolved}
        caption={`${tickets.previous.resolved} en el período anterior`}
        icon='tabler:circle-check'
        color='primary'
        change={describeChange(tickets.resolved, tickets.previous.resolved)}
        comparison={comparison}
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
