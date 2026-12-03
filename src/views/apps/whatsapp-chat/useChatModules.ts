// ** React Imports
import { useCallback, useEffect, useState } from 'react'

// ** Configs
import api from 'src/configs/api'
import { AppArea } from 'src/configs/userAccess'

export interface ChatModuleLine {
  id: string
  name: string
  area: AppArea
  whatsappPhone?: string | null
  whatsappStatus: string
}

/**
 * Líneas de WhatsApp (módulos) visibles para el usuario en el chat.
 * El backend devuelve solo los módulos cuyos chats el usuario puede ver (área asignada + permiso del módulo).
 * Con un único módulo el selector queda fijo (isLocked).
 */
export const useChatModules = () => {
  const [modules, setModules] = useState<ChatModuleLine[]>([])
  const [selectedModuleId, setSelectedModuleId] = useState<string>('')
  const [isLoading, setIsLoading] = useState<boolean>(true)

  const loadModules = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await api.get('/agents', { params: { scope: 'chat' } })
      const list: ChatModuleLine[] = Array.isArray(res.data) ? res.data.filter((m: { isActive?: boolean }) => m.isActive !== false) : []
      setModules(list)
      setSelectedModuleId(prev => (list.some(m => m.id === prev) ? prev : list[0]?.id || ''))
    } catch {
      setModules([])
      setSelectedModuleId('')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadModules()
  }, [loadModules])

  return {
    modules,
    selectedModule: modules.find(m => m.id === selectedModuleId) || null,
    selectModule: setSelectedModuleId,
    isLocked: modules.length <= 1,
    isLoading
  }
}
