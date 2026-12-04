// ** MUI Imports
import Grid from '@mui/material/Grid'

// ** Custom Components
import CardStatsHorizontalWithDetails from 'src/@core/components/card-statistics/card-stats-horizontal-with-details'

// ** Types & Helpers
import { WhatsAppAgentItem } from './types'
import { countTrainingItems } from './moduleMeta'

/** Resumen de los módulos (líneas, conversaciones y entrenamiento). */
const ModulesStatsCards = ({ modules }: { modules: WhatsAppAgentItem[] }) => {
  const connectedCount = modules.filter(m => m.whatsappStatus === 'CONNECTED').length
  const totalChats = modules.reduce((acc, m) => acc + (m._count?.conversations || 0), 0)
  const totalTraining = modules.reduce((acc, m) => acc + countTrainingItems(m), 0)

  const stats = [
    { stats: modules.length, title: 'Módulos', subtitle: 'Áreas con línea propia', color: 'info', icon: 'tabler:apps' },
    {
      stats: connectedCount,
      title: 'Líneas Conectadas',
      subtitle: 'Meta Cloud API activa',
      color: 'success',
      icon: 'tabler:brand-whatsapp'
    },
    { stats: totalChats, title: 'Conversaciones', subtitle: 'Todos los módulos', color: 'warning', icon: 'tabler:messages' },
    { stats: totalTraining, title: 'Entrenamiento IA', subtitle: 'Reglas, conocimiento y ejemplos', color: 'primary', icon: 'tabler:robot' }
  ] as const

  return (
    <>
      {stats.map(card => (
        <Grid key={card.title} size={{ xs: 12, sm: 6, md: 3 }}>
          <CardStatsHorizontalWithDetails
            stats={String(card.stats)}
            trend='positive'
            trendDiff=''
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

export default ModulesStatsCards
