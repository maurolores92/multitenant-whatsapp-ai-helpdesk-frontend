// ** Configs & Types
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import { useRemoteData } from 'src/hooks/useRemoteData'
import { OutreachTemplateOption } from './templateOptions'

export interface OutreachTemplatesState {
  options: OutreachTemplateOption[]
  isLoading: boolean

  /** Por qué no se pudieron leer las plantillas de Meta (se cargan a mano mientras tanto) */
  error: string | null
  reload: () => Promise<void>
}

const fetchTemplates = async (agentId: string) => {
  try {
    return (await api.get<OutreachTemplateOption[]>(`/agents/${agentId}/accounting-outreach/templates`)).data
  } catch (error) {
    throw new Error(getErrorMessage(error, 'No se pudieron leer las plantillas de Meta'))
  }
}

/** Plantillas aprobadas en la cuenta de WhatsApp Business de la línea de Contadores. */
export const useOutreachTemplates = (agentId: string): OutreachTemplatesState => {
  const { data, isLoading, error, reload } = useRemoteData(agentId, () => fetchTemplates(agentId))

  return {
    options: data ?? [],
    isLoading,
    error: error instanceof Error ? error.message : null,
    reload
  }
}
