// ** React Imports
import { useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs, Hooks & Types
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import { useRemoteData } from 'src/hooks/useRemoteData'
import { HolidayItem } from './holidayDate'

const EMPTY_HOLIDAYS: HolidayItem[] = []

/** Próximos feriados de la empresa y sus acciones. `area`: módulo cuyo permiso de IA se usa. */
export const useHolidays = (tenantId: string, area?: string) => {
  const [isSaving, setIsSaving] = useState(false)
  const url = `/tenants/${tenantId}/ai-training/holidays`
  const config = { params: area ? { area } : {} }

  const fetchHolidays = async (): Promise<HolidayItem[]> => {
    try {
      const res = await api.get(url, config)

      return Array.isArray(res.data) ? res.data : []
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudieron cargar los feriados'))
      throw error
    }
  }

  const { data: holidays = EMPTY_HOLIDAYS, isLoading, reload } = useRemoteData(`${url}?${area ?? ''}`, fetchHolidays)

  const runAction = async (action: () => Promise<unknown>, success: string, failure: string) => {
    setIsSaving(true)
    try {
      await action()
      toast.success(success)
      await reload()

      return true
    } catch (error) {
      toast.error(getErrorMessage(error, failure))

      return false
    } finally {
      setIsSaving(false)
    }
  }

  const addHoliday = (values: { date: string; name: string }) =>
    runAction(() => api.post(url, values, config), 'Feriado agregado', 'No se pudo agregar el feriado')

  const removeHoliday = (holiday: HolidayItem) =>
    runAction(
      () => api.delete(`${url}/${holiday.id}`, config),
      `${holiday.name}: ese día se atiende normalmente`,
      'No se pudo quitar el feriado'
    )

  return { holidays, isLoading, isSaving, addHoliday, removeHoliday }
}
