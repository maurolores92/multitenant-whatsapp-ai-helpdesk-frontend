// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs & Types
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import { AccountingClientItem } from './types'

/**
 * Baja o alta manual de un Cliente Contador (cuando el cliente lo pidió por otro medio que no es WhatsApp).
 * Si está dado de baja lo da de alta, y al revés. Recarga el listado al terminar.
 */
export const useAccountingClientOptOut = (onChanged: () => Promise<void>) => {
  const toggleOptOut = async (client: AccountingClientItem) => {
    const optedOut = !client.optedOutAt
    try {
      await api.patch(`/accounting-clients/${client.id}/opt-out`, { optedOut })
      toast.success(
        optedOut ? `${client.name}: dado de baja, no recibirá más recordatorios` : `${client.name}: dado de alta`
      )
      await onChanged()

      return true
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo cambiar la baja del cliente'))

      return false
    }
  }

  return { toggleOptOut }
}
