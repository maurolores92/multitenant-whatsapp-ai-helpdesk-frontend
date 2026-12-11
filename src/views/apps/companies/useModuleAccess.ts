// ** React Imports
import { useContext } from 'react'

// ** Hooks & Config
import { useAuth } from 'src/hooks/useAuth'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { hasFullAreaAccess } from 'src/configs/userAccess'

// ** Types & Helpers
import { WhatsAppAgentItem } from './types'
import { MODULE_AI_ACCESS } from './moduleMeta'

/**
 * Qué puede hacer el usuario en Configuración > Módulos:
 * - Superadmin: configurar y crear módulos (WhatsApp, ERP, envíos, Clientes VIP).
 * - Con el permiso "Configurar WhatsApp de sus módulos": la línea de WhatsApp de los módulos que ve.
 * - Superadmin y Admin: ver la actividad y el entrenamiento (el backend solo les envía esos datos).
 * - Todos: abrir la IA de sus módulos si tienen el permiso de IA de ese módulo.
 */
export const useModuleAccess = () => {
  const { user } = useAuth()
  const ability = useContext(AbilityContext)

  const canConfigure = user?.role === 'SUPER_ADMIN'
  const canConfigureWhatsApp = canConfigure || Boolean(ability?.can('manage', 'module-whatsapp'))
  const showStats = hasFullAreaAccess(user?.role)

  const canOpenAi = (module: WhatsAppAgentItem) => {
    const access = MODULE_AI_ACCESS[module.area]

    return Boolean(access && ability?.can(access.action, access.subject))
  }

  return { canConfigure, canConfigureWhatsApp, showStats, canOpenAi }
}
