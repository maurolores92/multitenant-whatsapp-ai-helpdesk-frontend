// ** React Imports
import { useState } from 'react'

// ** Configs
import api from 'src/configs/api'
import { AppArea } from 'src/configs/userAccess'
import { useRemoteData } from 'src/hooks/useRemoteData'

export interface ChatModuleLine {
  id: string
  name: string
  area: AppArea
  whatsappPhone?: string | null
  whatsappStatus: string
}

const NO_MODULES: ChatModuleLine[] = []

const fetchChatModules = async (): Promise<ChatModuleLine[]> => {
  try {
    const res = await api.get('/agents', { params: { scope: 'chat' } })

    return Array.isArray(res.data) ? res.data.filter((m: { isActive?: boolean }) => m.isActive !== false) : []
  } catch {
    return []
  }
}

/**
 * Líneas de WhatsApp (módulos) visibles para el usuario en el chat.
 * El backend devuelve solo los módulos cuyos chats el usuario puede ver (área asignada + permiso del módulo).
 * Con un único módulo el selector queda fijo (isLocked).
 */
export const useChatModules = () => {
  const { data: modules = NO_MODULES, isLoading } = useRemoteData('chat-modules', fetchChatModules)
  const [chosenModuleId, setChosenModuleId] = useState<string>('')

  // La elección del usuario vale mientras el módulo siga en la lista; si no, se usa el primero
  const selectedModule = modules.find(m => m.id === chosenModuleId) || modules[0] || null

  return {
    modules,
    selectedModule,
    selectModule: setChosenModuleId,
    isLocked: modules.length <= 1,
    isLoading
  }
}
