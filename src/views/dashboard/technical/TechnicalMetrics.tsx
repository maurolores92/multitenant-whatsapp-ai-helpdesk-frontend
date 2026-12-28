// ** MUI Imports
import Grid from '@mui/material/Grid'

// ** Subcomponents & Helpers
import MetricCard from '../shared/MetricCard'
import { percentage } from '../shared/dashboardFormatters'
import { describeChange } from '../shared/period'
import { cardGridSizes } from '../shared/gridLayout'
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
    const derivedRate = percentage(chats.derivedByAi, chats.resolved)
    const previousDerivedRate = percentage(chats.previous.derivedByAi, chats.previous.resolved)
    const managedRate = percentage(chats.resolvedByAi + chats.derivedByAi, chats.resolved)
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
      />,
      <MetricCard
        key='ai-derived'
        title={`Derivados por la IA · ${periodLabel}`}
        value={derivedRate === null ? '—' : `${derivedRate}%`}
        caption={`${chats.derivedByAi} de ${chats.resolved} chats cerrados con ticket de la IA${
          managedRate === null ? '' : ` · la IA gestionó el ${managedRate}% en total`
        }`}
        icon='tabler:route'
        color='secondary'
        change={
          derivedRate !== null && previousDerivedRate !== null
            ? describeChange(derivedRate, previousDerivedRate)
            : undefined
        }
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

  // Hasta 5 tarjetas en una sola fila en escritorio
  const sizes = cardGridSizes(cards.length, 5)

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

export default TechnicalMetrics
