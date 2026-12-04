// ** React Imports
import { useCallback, useEffect, useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs & Types
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import { OutreachConfig, OutreachFormValues } from './types'

/** Carga y guarda los envíos programados de un módulo de Contadores. */
export const useAccountingOutreachConfig = (agentId: string) => {
  const [config, setConfig] = useState<OutreachConfig | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const loadConfig = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await api.get<OutreachConfig>(`/agents/${agentId}/accounting-outreach`)
      setConfig(res.data)
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo cargar la configuración de envíos'))
    } finally {
      setIsLoading(false)
    }
  }, [agentId])

  useEffect(() => {
    loadConfig()
  }, [loadConfig])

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
