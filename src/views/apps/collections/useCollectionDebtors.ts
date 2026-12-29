// ** React Imports
import { useMemo, useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs & Types
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import { useRemoteData } from 'src/hooks/useRemoteData'
import { CollectionDebtorsList } from './types'
import { matchesDebtorSearch } from './debtorFormatters'

const EMPTY: CollectionDebtorsList = {
  items: [],
  total: 0,
  totals: { hc: 0, bk: 0, total: 0 },
  syncedAt: { hc: null, bk: null }
}

const fetchDebtors = async (): Promise<CollectionDebtorsList> => {
  try {
    const res = await api.get<CollectionDebtorsList>('/collections/debtors')

    return res.data ?? EMPTY
  } catch (error) {
    toast.error(getErrorMessage(error, 'No se pudo cargar el listado de clientes con deuda'))

    return EMPTY
  }
}

/** Clientes con deuda en HC y BK, con búsqueda por razón social, código o CUIT. */
export const useCollectionDebtors = () => {
  const [search, setSearch] = useState('')
  const { data, isLoading, reload } = useRemoteData('collections-debtors', fetchDebtors)
  const list = data ?? EMPTY

  const debtors = useMemo(() => list.items.filter(debtor => matchesDebtorSearch(debtor, search)), [list.items, search])

  return {
    debtors,
    totals: list.totals,
    debtorsCount: list.total,
    syncedAt: list.syncedAt,
    isLoading,
    search,
    setSearch,
    reload
  }
}
