// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs & Types
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import { useRemoteData } from 'src/hooks/useRemoteData'
import { ErpCustomerDetail } from './types'

const fetchCustomerDetail = async (id: string): Promise<ErpCustomerDetail> => {
  try {
    const res = await api.get(`/erp-customers/${id}`)

    return res.data
  } catch (error) {
    toast.error(getErrorMessage(error, 'No se pudo cargar el detalle del cliente'))
    throw error
  }
}

/** Detalle de un cliente (equipos, contratos y últimos tickets). No carga nada mientras `customerId` sea null. */
export const useErpCustomerDetail = (customerId: string | null) => {
  const { data, isLoading, reload } = useRemoteData(customerId, () => fetchCustomerDetail(customerId as string))

  // Mientras llega el cliente nuevo no se muestra el anterior
  const detail = data && data.id === customerId ? data : null

  return { detail, isLoading, reload }
}
