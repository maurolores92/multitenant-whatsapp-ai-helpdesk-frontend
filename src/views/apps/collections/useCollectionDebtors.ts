// ** React Imports
import { useMemo, useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs & Types
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import { useRemoteData } from 'src/hooks/useRemoteData'
import { CollectionDebtorsList } from './types'

const EMPTY: CollectionDebtorsList = { items: [], total: 0, syncedAt: null }

const fetchDebtors = async (): Promise<CollectionDebtorsList> => {
  try {
    const res = await api.get<CollectionDebtorsList>('/collections/debtors')

    return res.data ?? EMPTY
  } catch (error) {
    toast.error(getErrorMessage(error, 'No se pudo cargar el listado de clientes con deuda'))

    return EMPTY
  }
}

/** Clientes del ERP con deuda, con búsqueda por razón social o ID del ERP. */
export const useCollectionDebtors = () => {
  const [search, setSearch] = useState('')
  const { data, isLoading, reload } = useRemoteData('collections-debtors', fetchDebtors)
  const list = data ?? EMPTY

  const debtors = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return list.items

    return list.items.filter(
      debtor =>
        debtor.businessName.toLowerCase().includes(term) || (debtor.erpCustomerId ?? '').toLowerCase().includes(term)
    )
  }, [list.items, search])

  return { debtors, syncedAt: list.syncedAt, isLoading, search, setSearch, reload }
}
