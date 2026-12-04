// ** Third Party Imports
import toast from 'react-hot-toast'

// ** API, Types & Helpers
import api from 'src/configs/api'
import { useRemoteData } from 'src/hooks/useRemoteData'
import { CatalogCustomer, CatalogProblemType, TicketItem } from '../types'
import { mapApiTicket } from '../ticketMapper'

interface TicketsData {
  tickets: TicketItem[]
  customers: CatalogCustomer[]
  problemTypes: CatalogProblemType[]
}

const EMPTY_DATA: TicketsData = { tickets: [], customers: [], problemTypes: [] }

const fetchTicketsData = async (): Promise<TicketsData> => {
  try {
    const [ticketsRes, catalogsRes] = await Promise.all([
      api.get('/tickets'),
      api.get('/tickets/catalogs').catch(() => ({ data: { customers: [], problemTypes: [] } }))
    ])

    return {
      tickets: Array.isArray(ticketsRes.data) ? ticketsRes.data.map(mapApiTicket) : [],
      customers: Array.isArray(catalogsRes.data?.customers) ? catalogsRes.data.customers : [],
      problemTypes: Array.isArray(catalogsRes.data?.problemTypes) ? catalogsRes.data.problemTypes : []
    }
  } catch (error) {
    toast.error('No se pudieron cargar los tickets del servidor')
    throw error
  }
}

/** Tickets de Soporte Técnico y catálogos para editarlos (clientes con equipos y problemas ERP). */
export const useTicketsData = () => {
  const { data = EMPTY_DATA, isLoading, reload: fetchData } = useRemoteData('tickets', fetchTicketsData)

  return { ...data, isLoading, fetchData }
}
