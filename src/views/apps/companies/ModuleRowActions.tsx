// ** MUI Imports
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'

// ** Custom Components
import Icon from 'src/@core/components/icon'

// ** Types & Helpers
import { WhatsAppAgentItem } from './types'
import { hasErpSync } from './moduleMeta'

/** Acciones que se configuran en un modal (ModuleActionDialog). */
export type ModuleDialogAction = 'whatsapp' | 'erp' | 'outreach'

/** Todas las acciones de la fila: 'ai' y 'vip' navegan a su propia pantalla. */
export type ModuleAction = ModuleDialogAction | 'ai' | 'vip'

type ButtonColor = 'primary' | 'success' | 'info' | 'warning' | 'secondary'

interface ActionDefinition {
  action: ModuleAction
  label: string
  icon: string
  color: ButtonColor

  /** Configuración del módulo: solo el superadministrador. */
  requiresConfigure: boolean
  isAvailable: (module: WhatsAppAgentItem) => boolean
}

const ACTIONS: ActionDefinition[] = [
  {
    action: 'ai',
    label: 'Agente IA',
    icon: 'tabler:robot',
    color: 'secondary',
    requiresConfigure: false,
    isAvailable: () => true
  },
  {
    action: 'whatsapp',
    label: 'Configurar WhatsApp',
    icon: 'tabler:brand-whatsapp',
    color: 'success',
    requiresConfigure: true,
    isAvailable: () => true
  },
  {
    action: 'outreach',
    label: 'Envíos programados',
    icon: 'tabler:calendar-time',
    color: 'info',
    requiresConfigure: true,
    isAvailable: module => module.area === 'ACCOUNTING'
  },
  {
    action: 'vip',
    label: 'Clientes VIP (la IA no les responde)',
    icon: 'tabler:crown',
    color: 'primary',
    requiresConfigure: true,
    isAvailable: module => module.area === 'TECHNICAL_SERVICE'
  },
  {
    action: 'erp',
    label: 'Sincronización HelpCopies ERP',
    icon: 'tabler:database-import',
    color: 'warning',
    requiresConfigure: true,
    isAvailable: hasErpSync
  }
]

interface Props {
  module: WhatsAppAgentItem
  canConfigure: boolean
  canOpenAi: boolean
  onAction: (action: ModuleAction, module: WhatsAppAgentItem) => void
}

/** Botones de la fila de un módulo, filtrados por área y por lo que el usuario puede hacer. */
const ModuleRowActions = ({ module, canConfigure, canOpenAi, onAction }: Props) => {
  const visibleActions = ACTIONS.filter(definition => {
    if (!definition.isAvailable(module)) return false
    if (definition.action === 'ai') return canOpenAi

    return canConfigure || !definition.requiresConfigure
  })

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
