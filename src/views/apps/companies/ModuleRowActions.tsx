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

  /** Quién la ve: todos, quien configura WhatsApp de sus módulos, o solo el superadministrador. */
  access: 'all' | 'whatsapp' | 'superadmin'
  isAvailable: (module: WhatsAppAgentItem) => boolean
}

const ACTIONS: ActionDefinition[] = [
  {
    action: 'ai',
    label: 'Agente IA',
    icon: 'tabler:robot',
    color: 'secondary',
    access: 'all',
    isAvailable: () => true
  },
  {
    action: 'whatsapp',
    label: 'Configurar WhatsApp',
    icon: 'tabler:brand-whatsapp',
    color: 'success',
    access: 'whatsapp',
    isAvailable: () => true
  },
  {
    action: 'outreach',
    label: 'Envíos programados',
    icon: 'tabler:calendar-time',
    color: 'info',
    access: 'superadmin',
    isAvailable: module => module.area === 'ACCOUNTING'
  },
  {
    action: 'vip',
    label: 'Clientes VIP (la IA no les responde)',
    icon: 'tabler:crown',
    color: 'primary',
    access: 'superadmin',
    isAvailable: module => module.area === 'TECHNICAL_SERVICE'
  },
  {
    action: 'erp',
    label: 'Sincronización HelpCopies ERP',
    icon: 'tabler:database-import',
    color: 'warning',
    access: 'superadmin',
    isAvailable: hasErpSync
  }
]

interface Props {
  module: WhatsAppAgentItem
  canConfigure: boolean
  canConfigureWhatsApp: boolean
  canOpenAi: boolean
  onAction: (action: ModuleAction, module: WhatsAppAgentItem) => void
}

/** Botones de la fila de un módulo, filtrados por área y por lo que el usuario puede hacer. */
const ModuleRowActions = ({ module, canConfigure, canConfigureWhatsApp, canOpenAi, onAction }: Props) => {
  const visibleActions = ACTIONS.filter(definition => {
    if (!definition.isAvailable(module)) return false
    if (definition.action === 'ai') return canOpenAi
    if (definition.access === 'whatsapp') return canConfigureWhatsApp

    return canConfigure || definition.access === 'all'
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
