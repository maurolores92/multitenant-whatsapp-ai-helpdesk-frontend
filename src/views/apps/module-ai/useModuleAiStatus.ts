// ** React Imports
import { useCallback, useEffect, useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs & Types
import api from 'src/configs/api'
import { AgentArea } from 'src/views/apps/companies/types'

/**
 * Estado de la IA de un módulo: si responde (o no) los chats de WhatsApp de su línea.
 * Solo modifica aiEnabled: no toca el prompt ni el entrenamiento.
 */
export const useModuleAiStatus = (tenantId: string, area: AgentArea) => {
  const [aiEnabled, setAiEnabled] = useState<boolean | null>(null)
  const [isSaving, setIsSaving] = useState<boolean>(false)
  const configUrl = `/tenants/${tenantId}/ai-training/config?area=${area}`

  const loadStatus = useCallback(async () => {
    if (!tenantId) return
    try {
      const res = await api.get(configUrl)
      setAiEnabled(Boolean(res.data?.aiEnabled))
    } catch {
      setAiEnabled(null)
    }
  }, [configUrl, tenantId])

  useEffect(() => {
    loadStatus()
  }, [loadStatus])

  const changeStatus = async (enabled: boolean) => {
    setIsSaving(true)
    try {
      const res = await api.patch(configUrl, { aiEnabled: enabled })
      setAiEnabled(Boolean(res.data?.aiEnabled ?? enabled))
      toast.success(enabled ? 'IA activada: ya responde los chats' : 'IA desactivada: los chats pasan a operadores')

      return true
    } catch {
      toast.error('No se pudo cambiar el estado de la IA')

      return false
    } finally {
      setIsSaving(false)
    }
  }

  return { aiEnabled, isSaving, changeStatus }
}
