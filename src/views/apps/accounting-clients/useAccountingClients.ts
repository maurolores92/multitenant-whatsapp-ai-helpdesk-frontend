// ** React Imports
import { useCallback, useEffect, useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs & Types
import api from 'src/configs/api'
import {
  AccountingClientFormValues,
  AccountingClientItem,
  AccountingClientsPage,
  RepliedFilter,
  StatusFilter
} from './types'

const SEARCH_DEBOUNCE_MS = 400

export const getErrorMessage = (error: unknown, fallback: string) => {
  const message = (error as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message

  return Array.isArray(message) ? message[0] : message || fallback
}

/**
 * Listado paginado de Clientes Contadores (paginación y filtros en el servidor) y sus acciones.
 */
export const useAccountingClients = () => {
  const [data, setData] = useState<AccountingClientsPage>({ items: [], total: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [replied, setReplied] = useState<RepliedFilter>('ALL')
  const [status, setStatus] = useState<StatusFilter>('ALL')

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), SEARCH_DEBOUNCE_MS)

    return () => clearTimeout(timer)
  }, [search])

  // Al cambiar un filtro se vuelve a la primera página
  useEffect(() => {
    setPaginationModel(prev => ({ ...prev, page: 0 }))
  }, [debouncedSearch, replied, status])

  const loadClients = useCallback(async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams({
        page: String(paginationModel.page + 1),
        pageSize: String(paginationModel.pageSize)
      })
      if (debouncedSearch) params.set('search', debouncedSearch)
      if (replied !== 'ALL') params.set('replied', replied)
      if (status !== 'ALL') params.set('status', status)

      const res = await api.get(`/accounting-clients?${params.toString()}`)
      setData({ items: res.data?.items ?? [], total: res.data?.total ?? 0 })
    } catch (error) {
      setData({ items: [], total: 0 })
      toast.error(getErrorMessage(error, 'No se pudo cargar el listado de clientes'))
    } finally {
      setIsLoading(false)
    }
  }, [paginationModel, debouncedSearch, replied, status])

  useEffect(() => {
    loadClients()
  }, [loadClients])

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
