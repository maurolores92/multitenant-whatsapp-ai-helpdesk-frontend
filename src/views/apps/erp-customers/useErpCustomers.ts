// ** React Imports
import { useEffect, useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs & Types
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import { useRemoteData } from 'src/hooks/useRemoteData'
import { ALL_CONTRACT_TYPES, ContractTypeOption, CustomerOrigin, ErpCustomersPage } from './types'

const SEARCH_DEBOUNCE_MS = 400

const EMPTY_PAGE: ErpCustomersPage = { items: [], total: 0, lastSyncAt: null, lastSyncStatus: null }

const NO_CONTRACT_TYPES: ContractTypeOption[] = []

const fetchContractTypes = async (): Promise<ContractTypeOption[]> => {
  try {
    const res = await api.get('/erp-customers/contract-types')

    return Array.isArray(res.data) ? res.data : NO_CONTRACT_TYPES
  } catch {
    return NO_CONTRACT_TYPES
  }
}

const fetchCustomersPage = async (query: string): Promise<ErpCustomersPage> => {
  try {
    const res = await api.get(`/erp-customers?${query}`)

    return { ...EMPTY_PAGE, ...res.data }
  } catch (error) {
    toast.error(getErrorMessage(error, 'No se pudo cargar el listado de clientes'))

    return EMPTY_PAGE
  }
}

/**
 * Clientes guardados en WhatsApp IA desde la sincronización diaria con el ERP
 * (paginación, búsqueda y filtros en el servidor).
 */
export const useErpCustomers = () => {
  const [data, setData] = useState<ErpCustomersPage>(EMPTY_PAGE)
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [origin, setOriginFilter] = useState<CustomerOrigin>('erp')
  const [contractType, setContractTypeFilter] = useState<string>(ALL_CONTRACT_TYPES)

  // Al cambiar un filtro se vuelve a la primera página
  const resetPage = () => setPaginationModel(prev => (prev.page === 0 ? prev : { ...prev, page: 0 }))

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim())
      resetPage()
    }, SEARCH_DEBOUNCE_MS)

    return () => clearTimeout(timer)
  }, [search])

  const setOrigin = (value: CustomerOrigin) => {
    setOriginFilter(value)
    if (value === 'whatsapp') setContractTypeFilter(ALL_CONTRACT_TYPES)
    resetPage()
  }

  const setContractType = (value: string) => {
    setContractTypeFilter(value)
    resetPage()
  }

  const params = new URLSearchParams({
    page: String(paginationModel.page + 1),
    pageSize: String(paginationModel.pageSize),
    origin
  })
  if (debouncedSearch) params.set('search', debouncedSearch)
  if (contractType !== ALL_CONTRACT_TYPES) params.set('contractType', contractType)
  const query = params.toString()

  const { isLoading } = useRemoteData(query, () => fetchCustomersPage(query), setData)
  const { data: contractTypes } = useRemoteData('erp-contract-types', fetchContractTypes)

  return {
    customers: data.items,
    total: data.total,
    lastSyncAt: data.lastSyncAt,
    lastSyncStatus: data.lastSyncStatus,
    isLoading,
    paginationModel,
    setPaginationModel,
    search,
    setSearch,
    origin,
    setOrigin,
    contractType,
    setContractType,
    contractTypes: contractTypes ?? NO_CONTRACT_TYPES
  }
}
