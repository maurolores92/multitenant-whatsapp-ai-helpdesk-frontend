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
 * Líneas de WhatsApp del módulo de este chat (Chat Técnica o Chat Contadores).
 * El backend devuelve solo los módulos cuyos chats el usuario puede ver (área asignada + permiso del módulo).
 * Con una única línea el selector queda fijo (isLocked).
 */
export const useChatModules = (area: AppArea) => {
  const { data: allModules = NO_MODULES, isLoading } = useRemoteData('chat-modules', fetchChatModules)
  const modules = allModules.filter(m => m.area === area)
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
