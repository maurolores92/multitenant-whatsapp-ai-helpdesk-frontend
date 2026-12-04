// ** Third Party Imports
import toast from 'react-hot-toast'

// ** API & Types
import api from 'src/configs/api'
import { useAuth } from 'src/hooks/useAuth'
import { AgentArea, TenantRef, WhatsAppAgentItem } from './types'
import { useRemoteData } from 'src/hooks/useRemoteData'

const NO_MODULES: WhatsAppAgentItem[] = []

const fetchModules = async (): Promise<WhatsAppAgentItem[]> => {
  try {
    const res = await api.get('/agents')

    return Array.isArray(res.data) ? res.data : []
  } catch (error) {
    toast.error('No se pudieron cargar los módulos')
    throw error
  }
}

export interface CreateModuleInput {
  name: string
  area: AgentArea
  whatsappPhone: string
}

/**
 * Módulos del sistema: cada uno es una línea de WhatsApp (agente) asociada a un área,
 * con su propia IA. La compañía es un contenedor interno único (no se gestiona).
 */
export const useModules = () => {
  const { user } = useAuth()
  const { data: modules = NO_MODULES, isLoading, reload: loadModules } = useRemoteData('agents', fetchModules)

  const tenantId = user?.tenantId || user?.tenant?.id || ''
  const tenant: TenantRef = { id: tenantId, name: user?.tenant?.name || 'HelpCopies' }

  const createModule = async (input: CreateModuleInput): Promise<boolean> => {
    try {
      const res = await api.post('/agents', input)
      toast.success(`Módulo '${res.data.name}' creado`)
      await loadModules()

      return true
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'No se pudo crear el módulo')

      return false
    }
  }

  return { tenant, modules, isLoading, loadModules, createModule }
}
