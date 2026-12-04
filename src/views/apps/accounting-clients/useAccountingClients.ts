// ** React Imports
import { useEffect, useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs & Types
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import {
  AccountingClientFormValues,
  AccountingClientItem,
  AccountingClientsPage,
  RepliedFilter,
  StatusFilter
} from './types'
import { useRemoteData } from 'src/hooks/useRemoteData'

const SEARCH_DEBOUNCE_MS = 400

const EMPTY_PAGE: AccountingClientsPage = { items: [], total: 0 }

const fetchClientsPage = async (query: string): Promise<AccountingClientsPage> => {
  try {
    const res = await api.get(`/accounting-clients?${query}`)

    return { items: res.data?.items ?? [], total: res.data?.total ?? 0 }
  } catch (error) {
    toast.error(getErrorMessage(error, 'No se pudo cargar el listado de clientes'))

    return EMPTY_PAGE
  }
}

/**
 * Listado paginado de Clientes Contadores (paginación y filtros en el servidor) y sus acciones.
 */
export const useAccountingClients = () => {
  const [data, setData] = useState<AccountingClientsPage>(EMPTY_PAGE)
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [replied, setRepliedFilter] = useState<RepliedFilter>('ALL')
  const [status, setStatusFilter] = useState<StatusFilter>('ALL')

  // Al cambiar un filtro se vuelve a la primera página
  const resetPage = () => setPaginationModel(prev => (prev.page === 0 ? prev : { ...prev, page: 0 }))

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim())
      resetPage()
    }, SEARCH_DEBOUNCE_MS)

    return () => clearTimeout(timer)
  }, [search])

  const setReplied = (value: RepliedFilter) => {
    setRepliedFilter(value)
    resetPage()
  }

  const setStatus = (value: StatusFilter) => {
    setStatusFilter(value)
    resetPage()
  }

  const params = new URLSearchParams({
    page: String(paginationModel.page + 1),
    pageSize: String(paginationModel.pageSize)
  })
  if (debouncedSearch) params.set('search', debouncedSearch)
  if (replied !== 'ALL') params.set('replied', replied)
  if (status !== 'ALL') params.set('status', status)
  const query = params.toString()

  const { isLoading, reload: loadClients } = useRemoteData(query, () => fetchClientsPage(query), setData)

  const saveClient = async (values: AccountingClientFormValues, editing: AccountingClientItem | null) => {
    try {
      if (editing) {
        await api.patch(`/accounting-clients/${editing.id}`, values)
        toast.success('Cliente actualizado')
      } else {
        await api.post('/accounting-clients', values)
        toast.success('Cliente agregado')
      }
      await loadClients()

      return true
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo guardar el cliente'))

      return false
    }
  }

  const toggleStatus = async (client: AccountingClientItem) => {
    const isActive = !client.isActive
    try {
      await api.patch(`/accounting-clients/${client.id}/status`, { isActive })
      setData(prev => ({ ...prev, items: prev.items.map(c => (c.id === client.id ? { ...c, isActive } : c)) }))
      toast.success(isActive ? `${client.name}: envíos habilitados` : `${client.name}: no recibirá más mensajes`)
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo cambiar el estado del cliente'))
    }
  }

  const deleteClient = async (client: AccountingClientItem) => {
    try {
      await api.delete(`/accounting-clients/${client.id}`)
      toast.success('Cliente eliminado')
      await loadClients()

      return true
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo eliminar el cliente'))

      return false
    }
  }

  return {
    clients: data.items,
    total: data.total,
    isLoading,
    paginationModel,
    setPaginationModel,
    search,
    setSearch,
    replied,
    setReplied,
    status,
    setStatus,
    loadClients,
    saveClient,
    toggleStatus,
    deleteClient
  }
}
