// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs & Types
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import { useRemoteData } from 'src/hooks/useRemoteData'
import { CollectionDebtorDetail } from './types'

const fetchDetail = async (clientCode: string): Promise<CollectionDebtorDetail | null> => {
  try {
    const res = await api.get<CollectionDebtorDetail>(`/collections/debtors/${encodeURIComponent(clientCode)}`)

    return res.data
  } catch (error) {
    toast.error(getErrorMessage(error, 'No se pudo cargar el estado de cuenta del cliente'))

    return null
  }
}

/** Estado de cuenta de un cliente (null = no cargar). */
export const useCollectionDebtorDetail = (clientCode: string | null) => {
  const { data, isLoading } = useRemoteData(clientCode ? `collections-debtor:${clientCode}` : null, () =>
    fetchDetail(clientCode ?? '')
  )

  return { detail: clientCode && data?.clientCode === clientCode ? data : null, isLoading }
}
