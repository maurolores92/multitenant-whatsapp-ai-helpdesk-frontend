// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs & Types
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import { AccountingClientItem } from './types'

/**
 * Vuelve "Respondió" a No para que el cliente reciba de nuevo los mensajes programados del mes
 * (desde el mensaje inicial). Recarga el listado al terminar.
 */
export const useAccountingClientReplyReset = (onChanged: () => Promise<void>) => {
  const resetReply = async (client: AccountingClientItem) => {
    try {
      await api.patch(`/accounting-clients/${client.id}/reset-reply`)
      toast.success(`${client.name}: vuelve a recibir los mensajes de este mes`)
      await onChanged()

      return true
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo cambiar "Respondió" del cliente'))

      return false
    }
  }

  return { resetReply }
}
