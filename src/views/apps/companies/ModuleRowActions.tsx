// ** MUI Imports
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'

// ** Custom Components
import Icon from 'src/@core/components/icon'

// ** Types & Helpers
import { WhatsAppAgentItem } from './types'
import { hasAccountStatementsSync, hasErpSync, usesAi } from './moduleMeta'
import brand from 'src/configs/brand'

/** Acciones que se configuran en un modal (ModuleActionDialog). */
export type ModuleDialogAction = 'whatsapp' | 'erp' | 'outreach' | 'account-statements'

/** Todas las acciones de la fila: 'ai' y 'vip' navegan a su propia pantalla. */
export type ModuleAction = ModuleDialogAction | 'ai' | 'vip'

type ButtonColor = 'primary' | 'success' | 'info' | 'warning' | 'secondary'

interface ActionDefinition {
  action: ModuleAction
  label: string
  icon: string
  color: ButtonColor
  isAvailable: (module: WhatsAppAgentItem) => boolean
}

const ACTIONS: ActionDefinition[] = [
  {
    action: 'ai',
    label: 'Agente IA',
    icon: 'tabler:robot',
    color: 'secondary',
    isAvailable: module => usesAi(module.area)
  },
  {
    action: 'whatsapp',
    label: 'Configurar WhatsApp',
    icon: 'tabler:brand-whatsapp',
    color: 'success',
    isAvailable: () => true
  },
  {
    action: 'outreach',
    label: 'Envíos programados',
    icon: 'tabler:calendar-time',
    color: 'info',
    isAvailable: module => module.area === 'ACCOUNTING'
  },
  {
    action: 'vip',
    label: 'Clientes VIP (la IA no les responde)',
    icon: 'tabler:crown',
    color: 'primary',
    isAvailable: module => module.area === 'TECHNICAL_SERVICE'
  },
  {
    action: 'erp',
    label: `Sincronización ${brand.erpName}`,
    icon: 'tabler:database-import',
    color: 'warning',
    isAvailable: hasErpSync
  },
  {
    action: 'account-statements',
    label: `Sincronizar estados de cuenta (${brand.erpName})`,
    icon: 'tabler:file-dollar',
    color: 'warning',
    isAvailable: hasAccountStatementsSync
  }
]

interface Props {
  module: WhatsAppAgentItem
  canRunAction: (action: ModuleAction, module: WhatsAppAgentItem) => boolean
  onAction: (action: ModuleAction, module: WhatsAppAgentItem) => void
}

/** Botones de la fila de un módulo, filtrados por área y por permisos del usuario. */
const ModuleRowActions = ({ module, canRunAction, onAction }: Props) => {
  const visibleActions = ACTIONS.filter(
    definition => definition.isAvailable(module) && canRunAction(definition.action, module)
  )

  return (
    <>
      {visibleActions.map(definition => (
        <Tooltip key={definition.action} title={definition.label}>
          <IconButton
            size='small'
            color={definition.color}
            aria-label={definition.label}
            onClick={() => onAction(definition.action, module)}
          >
            <Icon icon={definition.icon} fontSize='1.125rem' />
          </IconButton>
        </Tooltip>
      ))}
    </>
  )
}

export default ModuleRowActions
