// ** React Imports
import { useState, useEffect, useCallback } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** API & Types
import api from 'src/configs/api'
import { useAuth } from 'src/hooks/useAuth'
import { AgentArea, TenantRef, WhatsAppAgentItem } from './types'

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
  const [modules, setModules] = useState<WhatsAppAgentItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const tenantId = user?.tenantId || user?.tenant?.id || ''
  const tenant: TenantRef = { id: tenantId, name: user?.tenant?.name || 'HelpCopies' }

  const loadModules = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await api.get('/agents')
      setModules(Array.isArray(res.data) ? res.data : [])
    } catch {
      toast.error('No se pudieron cargar los módulos')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadModules()
  }, [loadModules])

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
