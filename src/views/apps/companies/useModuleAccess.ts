// ** React Imports
import { useContext } from 'react'

// ** Hooks & Config
import { useAuth } from 'src/hooks/useAuth'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { hasFullAreaAccess } from 'src/configs/userAccess'

// ** Types & Helpers
import { WhatsAppAgentItem } from './types'
import { MODULE_AI_ACCESS, MODULE_WHATSAPP_SUBJECT } from './moduleMeta'
import { ModuleAction } from './ModuleRowActions'

/**
 * Qué puede hacer el usuario en Configuración > Módulos:
 * - Crear módulos nuevos: solo Superadmin.
 * - Cada acción de fila (Agente IA, Configurar WhatsApp, ERP, Clientes VIP, Envíos Programados)
 *   se muestra únicamente si el usuario tiene el permiso correspondiente activado para ese módulo.
 * - Superadmin y Admin ven actividad y entrenamiento.
 */
export const useModuleAccess = () => {
  const { user } = useAuth()
  const ability = useContext(AbilityContext)

  const canCreateModule = user?.role === 'SUPER_ADMIN'
  const showStats = hasFullAreaAccess(user?.role)

  const canRunAction = (action: ModuleAction, module: WhatsAppAgentItem): boolean => {
    if (action === 'ai') {
      const access = MODULE_AI_ACCESS[module.area]

      return Boolean(access && ability?.can(access.action, access.subject))
    }

    if (action === 'whatsapp') {
      const subject = MODULE_WHATSAPP_SUBJECT[module.area]

      return Boolean(subject && ability?.can('manage', subject))
    }

    if (action === 'erp') {
      return Boolean(ability?.can('manage', 'erp-sync'))
    }

    if (action === 'vip') {
      return Boolean(ability?.can('manage', 'vip-contacts'))
    }

    if (action === 'outreach') {
      return Boolean(ability?.can('manage', 'accounting-outreach'))
    }

    if (action === 'account-statements') {
      return Boolean(ability?.can('manage', 'collections-sync'))
    }

    return false
  }

  return { canCreateModule, showStats, canRunAction }
}
