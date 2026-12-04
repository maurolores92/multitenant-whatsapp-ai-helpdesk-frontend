// ** React Imports
import { useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs & Types
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import { OutreachConfig, OutreachFormValues } from './types'
import { useRemoteData } from 'src/hooks/useRemoteData'

const fetchOutreachConfig = async (agentId: string): Promise<OutreachConfig | null> => {
  try {
    return (await api.get<OutreachConfig>(`/agents/${agentId}/accounting-outreach`)).data
  } catch (error) {
    toast.error(getErrorMessage(error, 'No se pudo cargar la configuración de envíos'))

    return null
  }
}

/** Carga y guarda los envíos programados de un módulo de Contadores. */
export const useAccountingOutreachConfig = (agentId: string) => {
  const [config, setConfig] = useState<OutreachConfig | null>(null)
  const { isLoading } = useRemoteData(agentId, () => fetchOutreachConfig(agentId), setConfig)

  const saveConfig = async (values: OutreachFormValues) => {
    try {
      const res = await api.put<OutreachConfig>(`/agents/${agentId}/accounting-outreach`, values)
      setConfig(res.data)
      toast.success(values.isEnabled ? 'Envíos programados activos' : 'Configuración guardada (envíos desactivados)')

      return true
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo guardar la configuración'))

      return false
    }
  }

  return { config, isLoading, saveConfig }
}
