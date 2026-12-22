// ** React Imports
import { useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** API, Hooks & Types
import api from 'src/configs/api'
import { useRemoteData } from 'src/hooks/useRemoteData'
import { TicketPriority, TicketStatus } from 'src/views/apps/tickets/types'
import { mapApiSuppliesTicket, SuppliesTicketItem } from './types'

const EMPTY_TICKETS: SuppliesTicketItem[] = []

const fetchSuppliesTickets = async (): Promise<SuppliesTicketItem[]> => {
  try {
    const res = await api.get('/tickets/supplies')

    return Array.isArray(res.data) ? res.data.map(mapApiSuppliesTicket) : []
  } catch (error) {
    toast.error('No se pudieron cargar los tickets de insumos')
    throw error
  }
}

export interface UpdateSuppliesTicketPayload {
  status: TicketStatus
  priority: TicketPriority
  resolutionNotes: string
}

/** Carga y actualización de tickets de compra de insumos (TyM 1/2 y no clientes). */
export const useSuppliesTickets = () => {
  const { data: tickets = EMPTY_TICKETS, isLoading, reload } = useRemoteData('supplies-tickets', fetchSuppliesTickets)
  const [isSaving, setIsSaving] = useState(false)

  const updateTicket = async (ticketId: string, payload: UpdateSuppliesTicketPayload): Promise<boolean> => {
    setIsSaving(true)
    try {
      await api.patch(`/tickets/supplies/${ticketId}`, payload)
      toast.success('Ticket de insumos actualizado')
      await reload()

      return true
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Error al actualizar el ticket de insumos')

      return false
    } finally {
      setIsSaving(false)
    }
  }

  return { tickets, isLoading, isSaving, reload, updateTicket }
}
