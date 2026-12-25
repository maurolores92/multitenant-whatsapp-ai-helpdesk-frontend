// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Config & Hooks
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import { useRemoteData } from 'src/hooks/useRemoteData'

// ** Types
import { AiSavingsFormValues, AiSavingsSettings, toPayload } from './types'

const fetchSettings = async (): Promise<AiSavingsSettings> => {
  try {
    return (await api.get<AiSavingsSettings>('/dashboard/savings-settings')).data
  } catch (error) {
    toast.error(getErrorMessage(error, 'No se pudo cargar la configuración del ahorro'))
    throw error
  }
}

/** Configuración del ahorro de la IA de la empresa (solo superadmin). Se carga al abrir el diálogo. */
export const useAiSavingsSettings = (open: boolean) => {
  const { data, isLoading, reload } = useRemoteData(open ? 'ai-savings-settings' : null, fetchSettings)

  const save = async (values: AiSavingsFormValues) => {
    try {
      await api.patch('/dashboard/savings-settings', toPayload(values))
      toast.success('Configuración del ahorro guardada')
      await reload()

      return true
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo guardar la configuración'))

      return false
    }
  }

  return { settings: data ?? null, isLoading, save }
}
