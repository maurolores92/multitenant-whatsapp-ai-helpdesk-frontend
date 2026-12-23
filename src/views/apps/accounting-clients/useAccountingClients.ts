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
  AccountingClientsSummary,
  StageFilter,
  StatusFilter
} from './types'
import { useRemoteData } from 'src/hooks/useRemoteData'

const SEARCH_DEBOUNCE_MS = 400

const EMPTY_PAGE: AccountingClientsPage = { items: [], total: 0 }

const EMPTY_SUMMARY: AccountingClientsSummary = { missing: 0, media: 0, noData: 0, done: 0 }

const fetchClientsPage = async (query: string): Promise<AccountingClientsPage> => {
  try {
    const res = await api.get(`/accounting-clients?${query}`)

    return { items: res.data?.items ?? [], total: res.data?.total ?? 0 }
  } catch (error) {
    toast.error(getErrorMessage(error, 'No se pudo cargar el listado de clientes'))

    return EMPTY_PAGE
  }
}

const fetchSummary = async (search: string): Promise<AccountingClientsSummary> => {
  try {
    const res = await api.get<AccountingClientsSummary>('/accounting-clients/summary', {
      params: search ? { search } : undefined
    })

    return res.data
  } catch {
    // Sin totales el listado sigue funcionando: los filtros se muestran sin número
    return EMPTY_SUMMARY
  }
}

/** Mes en curso en Argentina: "2026-12" */
const currentArgentinaMonth = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit'
  }).format(new Date())

/** Descarga un archivo recibido como blob con el nombre indicado. */
const downloadBlob = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}

/**
 * Listado paginado de Clientes Contadores (paginación y filtros en el servidor) y sus acciones.
 */
export const useAccountingClients = () => {
  const [data, setData] = useState<AccountingClientsPage>(EMPTY_PAGE)
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [status, setStatusFilter] = useState<StatusFilter>('ALL')
  const [stage, setStageFilter] = useState<StageFilter>('ALL')
  const [isExporting, setIsExporting] = useState(false)

  // Al cambiar un filtro se vuelve a la primera página
  const resetPage = () => setPaginationModel(prev => (prev.page === 0 ? prev : { ...prev, page: 0 }))

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim())
      resetPage()
    }, SEARCH_DEBOUNCE_MS)

    return () => clearTimeout(timer)
  }, [search])

  const setStatus = (value: StatusFilter) => {
    setStatusFilter(value)
    resetPage()
  }

  const setStage = (value: StageFilter) => {
    setStageFilter(value)
    resetPage()
  }

  const params = new URLSearchParams({
    page: String(paginationModel.page + 1),
    pageSize: String(paginationModel.pageSize)
  })
  if (debouncedSearch) params.set('search', debouncedSearch)
  if (status !== 'ALL') params.set('status', status)
  if (stage !== 'ALL') params.set('stage', stage)
  const query = params.toString()

  const { isLoading, reload: reloadPage } = useRemoteData(query, () => fetchClientsPage(query), setData)
  const { data: summary, reload: reloadSummary } = useRemoteData(`summary:${debouncedSearch}`, () =>
    fetchSummary(debouncedSearch)
  )

  // Cualquier cambio (contador, baja, edición) mueve los totales de los filtros
  const loadClients = async () => {
    await Promise.all([reloadPage(), reloadSummary()])
  }

  /** Excel con los contadores del mes en curso. */
  const exportCounters = async () => {
    setIsExporting(true)
    try {
      const res = await api.get<Blob>('/accounting-clients/counters/export', { responseType: 'blob' })

      // El nombre se arma acá: el navegador no expone Content-Disposition entre dominios distintos
      downloadBlob(res.data, `contadores-${currentArgentinaMonth()}.xlsx`)
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo exportar los contadores'))
    } finally {
      setIsExporting(false)
    }
  }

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
      void reloadSummary()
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
    status,
    setStatus,
    stage,
    setStage,
    summary: summary ?? EMPTY_SUMMARY,
    exportCounters,
    isExporting,
    loadClients,
    saveClient,
    toggleStatus,
    deleteClient
  }
}
