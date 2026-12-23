// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs & Types
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import { AccountingClientMedia, AccountingCounterReading, isConfirmedReading } from './types'

/** Fotos, documentos y videos que mandó el cliente este mes (los más recientes primero). */
export const fetchClientMedia = async (clientId: string): Promise<AccountingClientMedia[]> => {
  try {
    const res = await api.get<AccountingClientMedia[]>(`/accounting-clients/${clientId}/media`)

    return res.data
  } catch (error) {
    toast.error(getErrorMessage(error, 'No se pudieron cargar las fotos del cliente'))

    return []
  }
}

/**
 * Carga y borrado de contadores de un Cliente Contador desde el panel (ej. el cliente mandó una foto).
 * Devuelven los contadores del mes actualizados, o null si falló. Recargan el listado al terminar.
 */
export const useAccountingClientCounters = (onChanged: () => Promise<void>) => {
  const addCounter = async (clientId: string, value: number) => {
    try {
      const res = await api.post<AccountingCounterReading[]>(`/accounting-clients/${clientId}/counters`, { value })
      toast.success('Contador cargado: ya no se le escribe este mes')
      await onChanged()

      return res.data
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo cargar el contador'))

      return null
    }
  }

  const removeCounter = async (clientId: string, readingId: string) => {
    try {
      const res = await api.delete<AccountingCounterReading[]>(`/accounting-clients/${clientId}/counters/${readingId}`)
      toast.success(
        res.data.some(isConfirmedReading) ? 'Contador borrado' : 'Contador borrado: vuelve a recibir los mensajes'
      )
      await onChanged()

      return res.data
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo borrar el contador'))

      return null
    }
  }

  const confirmCounter = async (clientId: string, readingId: string) => {
    try {
      const res = await api.patch<AccountingCounterReading[]>(
        `/accounting-clients/${clientId}/counters/${readingId}/confirm`
      )
      toast.success('Contador confirmado: ya no se le escribe este mes')
      await onChanged()

      return res.data
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo confirmar el contador'))

      return null
    }
  }

  return { addCounter, removeCounter, confirmCounter }
}
