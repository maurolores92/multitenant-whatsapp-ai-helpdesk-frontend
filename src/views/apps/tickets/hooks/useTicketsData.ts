// ** React Imports
import { useCallback, useEffect, useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** API, Types & Helpers
import api from 'src/configs/api'
import { CatalogCustomer, CatalogProblemType, TicketItem } from '../types'
import { mapApiTicket } from '../ticketMapper'

/** Tickets de Soporte Técnico y catálogos para editarlos (clientes con equipos y problemas ERP). */
export const useTicketsData = () => {
  const [tickets, setTickets] = useState<TicketItem[]>([])
  const [customers, setCustomers] = useState<CatalogCustomer[]>([])
  const [problemTypes, setProblemTypes] = useState<CatalogProblemType[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchData = useCallback(async () => {
    setIsLoading(true)
    try {
      const [ticketsRes, catalogsRes] = await Promise.all([
        api.get('/tickets'),
        api.get('/tickets/catalogs').catch(() => ({ data: { customers: [], problemTypes: [] } }))
      ])

      setTickets(Array.isArray(ticketsRes.data) ? ticketsRes.data.map(mapApiTicket) : [])
      setCustomers(Array.isArray(catalogsRes.data?.customers) ? catalogsRes.data.customers : [])
      setProblemTypes(Array.isArray(catalogsRes.data?.problemTypes) ? catalogsRes.data.problemTypes : [])
    } catch {
      toast.error('No se pudieron cargar los tickets del servidor')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  return { tickets, customers, problemTypes, isLoading, fetchData }
}
