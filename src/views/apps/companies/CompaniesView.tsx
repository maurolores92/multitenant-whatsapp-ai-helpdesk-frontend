// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import CardHeader from '@mui/material/CardHeader'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CardStatsHorizontalWithDetails from 'src/@core/components/card-statistics/card-stats-horizontal-with-details'

// ** Hooks & Subcomponents
import { useModules } from './useModules'
import { WhatsAppAgentItem } from './types'
import { countTrainingItems } from './moduleMeta'
import ModulesTable, { ModuleAction } from './ModulesTable'
import ModuleActionDialog from './ModuleActionDialog'
import CreateModuleDialog from './CreateModuleDialog'

/**
 * Configuración > Módulos. Cada módulo (Soporte Técnico, Contadores...) es una línea de
 * WhatsApp con su propia IA. Reutiliza la ruta /companies del antiguo modo empresa.
 */
const CompaniesView = () => {
  const { tenant, modules, isLoading, loadModules, createModule } = useModules()
  const [active, setActive] = useState<{ action: ModuleAction; module: WhatsAppAgentItem } | null>(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)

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
    <Grid container spacing={6}>
      {stats.map(card => (
        <Grid key={card.title} item xs={12} sm={6} md={3}>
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

      <Grid item xs={12}>
        <Card>
          <CardHeader
            title='Módulos'
            subheader='Cada módulo tiene su propia línea de WhatsApp y su propia IA. El entrenamiento se gestiona desde Configuración > IA.'
            action={
              <Button variant='contained' startIcon={<Icon icon='tabler:plus' />} onClick={() => setIsCreateOpen(true)}>
                Nuevo Módulo
              </Button>
            }
          />
          <ModulesTable
            modules={modules}
            isLoading={isLoading}
            onAction={(action, module) => setActive({ action, module })}
          />
        </Card>
      </Grid>

      <ModuleActionDialog active={active} tenant={tenant} onClose={() => setActive(null)} onRefresh={loadModules} />
      <CreateModuleDialog open={isCreateOpen} onClose={() => setIsCreateOpen(false)} onCreate={createModule} />
    </Grid>
  )
}

export default CompaniesView
