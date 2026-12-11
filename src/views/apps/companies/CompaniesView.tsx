// ** React Imports
import { useState } from 'react'

// ** Next Import
import { useRouter } from 'next/router'

// ** MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import CardHeader from '@mui/material/CardHeader'

// ** Custom Components
import Icon from 'src/@core/components/icon'

// ** Hooks & Subcomponents
import { useModules } from './useModules'
import { useModuleAccess } from './useModuleAccess'
import { WhatsAppAgentItem } from './types'
import { MODULE_AI_ACCESS } from './moduleMeta'
import { ModuleAction, ModuleDialogAction } from './ModuleRowActions'
import ModulesTable from './ModulesTable'
import ModulesStatsCards from './ModulesStatsCards'
import ModuleActionDialog from './ModuleActionDialog'
import CreateModuleDialog from './CreateModuleDialog'

/**
 * Configuración > Módulos. Cada módulo (Soporte Técnico, Contadores...) es una línea de
 * WhatsApp con su propia IA. Reutiliza la ruta /companies del antiguo modo empresa.
 * Cada usuario ve sus módulos. La configuración es del superadmin, salvo la línea de WhatsApp,
 * que también puede configurar quien tenga el permiso "Configurar WhatsApp de sus módulos".
 */
const CompaniesView = () => {
  const { tenant, modules, isLoading, loadModules, createModule } = useModules()
  const { canConfigure, canConfigureWhatsApp, showStats, canOpenAi } = useModuleAccess()
  const [active, setActive] = useState<{ action: ModuleDialogAction; module: WhatsAppAgentItem } | null>(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const router = useRouter()

  // IA y Clientes VIP son pantallas propias; las demás acciones se abren en un modal
  const handleAction = (action: ModuleAction, module: WhatsAppAgentItem) => {
    if (action === 'ai') {
      const aiPath = MODULE_AI_ACCESS[module.area]?.path
      if (aiPath) router.push(aiPath)

      return
    }
    if (action === 'vip') {
      router.push('/vip-contacts')

      return
    }
    setActive({ action, module })
  }

  return (
    <Grid container spacing={6}>
      {showStats && <ModulesStatsCards modules={modules} />}

      <Grid size={12}>
        <Card>
          <CardHeader
            title='Módulos'
            subheader='Cada módulo tiene su propia línea de WhatsApp y su propia IA. Entrená la IA desde la acción "Agente IA" de cada módulo.'
            action={
              canConfigure ? (
                <Button variant='contained' startIcon={<Icon icon='tabler:plus' />} onClick={() => setIsCreateOpen(true)}>
                  Nuevo Módulo
                </Button>
              ) : null
            }
          />
          <ModulesTable
            modules={modules}
            isLoading={isLoading}
            canConfigure={canConfigure}
            canConfigureWhatsApp={canConfigureWhatsApp}
            showStats={showStats}
            canOpenAi={canOpenAi}
            onAction={handleAction}
          />
        </Card>
      </Grid>

      {canConfigureWhatsApp && (
        <ModuleActionDialog active={active} tenant={tenant} onClose={() => setActive(null)} onRefresh={loadModules} />
      )}
      {canConfigure && (
        <CreateModuleDialog open={isCreateOpen} onClose={() => setIsCreateOpen(false)} onCreate={createModule} />
      )}
    </Grid>
  )
}

export default CompaniesView
