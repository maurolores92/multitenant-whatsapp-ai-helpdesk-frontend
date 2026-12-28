// ** React Imports
import { useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** API, Types & Helpers
import api from 'src/configs/api'
import {
  TicketItem,
  TicketPriority,
  TicketQuickEditField,
  TicketReason,
  TicketServiceType,
  TicketStatus
} from '../types'
import { describeTicketEquipment } from '../ticketMapper'
import { ServiceOrderNoticeResponse, showServiceOrderNoticeResult } from '../serviceOrderNoticeFeedback'

export interface TicketEditForm {
  customerId: string
  equipmentId: string
  status: TicketStatus
  priority: TicketPriority
  serviceType: TicketServiceType
  reason: TicketReason
  problemTypeId: string
  serviceOrderNumber: string
  scheduledDate: string
  resolutionNotes: string
}

export interface QuickEditState {
  ticket: TicketItem
  field: TicketQuickEditField
  selectedValue: string
}

const EMPTY_EDIT_FORM: TicketEditForm = {
  customerId: '',
  equipmentId: '',
  status: 'OPEN',
  priority: 'HIGH',
  serviceType: 'ONSITE_PHYSICAL',
  reason: 'OTHER',
  problemTypeId: '',
  serviceOrderNumber: '',
  scheduledDate: '',
  resolutionNotes: ''
}

const buildOrderMessage = (ticket: TicketItem, orderNumber: string) => {
  const equipment = describeTicketEquipment(ticket)

  return `Estimado/a ${ticket.customerName}, le informamos que se ha generado la *Orden de Servicio N° ${
    orderNumber.trim() || '######'
  }* para la atención técnica${equipment ? ` de su equipo *${equipment}*` : ''}.`
}

/** Acciones sobre un ticket: notificar orden de servicio, edición completa, edición rápida y eliminar (cancelar). */
export const useTicketActions = (onSaved: () => void) => {
  const [orderModalTicket, setOrderModalTicket] = useState<TicketItem | null>(null)
  const [serviceOrderInput, setServiceOrderInput] = useState('')
  const [whatsappMessageInput, setWhatsappMessageInput] = useState('')
  const [isSendingOrder, setIsSendingOrder] = useState(false)

  const [editingTicket, setEditingTicket] = useState<TicketItem | null>(null)
  const [editForm, setEditForm] = useState<TicketEditForm>(EMPTY_EDIT_FORM)

  const [quickEdit, setQuickEdit] = useState<QuickEditState | null>(null)
  const [isSavingQuickEdit, setIsSavingQuickEdit] = useState(false)

  const openOrderModal = (ticket: TicketItem) => {
    const initial = ticket.serviceOrderNumber || ''
    setOrderModalTicket(ticket)
    setServiceOrderInput(initial)
    setWhatsappMessageInput(buildOrderMessage(ticket, initial))
  }

  const changeOrderNumber = (value: string) => {
    setServiceOrderInput(value)
    if (orderModalTicket) setWhatsappMessageInput(buildOrderMessage(orderModalTicket, value))
  }

  const sendOrderToWhatsApp = async () => {
    if (!orderModalTicket || !serviceOrderInput.trim()) return
    setIsSendingOrder(true)
    const orderNumber = serviceOrderInput.trim()
    try {
      const res = orderModalTicket.rawId
        ? await api.post<ServiceOrderNoticeResponse>(`/tickets/${orderModalTicket.rawId}/notify-service-order`, {
            serviceOrderNumber: orderNumber,
            customMessage: whatsappMessageInput.trim()
          })
        : undefined
      showServiceOrderNoticeResult(orderNumber, res?.data)
      setOrderModalTicket(null)
      onSaved()
    } catch {
      toast.error('No se pudo notificar la orden al servidor')
    } finally {
      setIsSendingOrder(false)
    }
  }

  const openEdit = (ticket: TicketItem) => {
    setEditingTicket(ticket)
    setEditForm({
      customerId: ticket.customerId || '',
      equipmentId: ticket.equipmentId || '',
      status: ticket.status,
      priority: ticket.priority,
      serviceType: ticket.serviceType,
      reason: ticket.reason,
      problemTypeId: ticket.problemTypeId || '',
      serviceOrderNumber: ticket.serviceOrderNumber || '',
      scheduledDate: ticket.scheduledDate ? ticket.scheduledDate.slice(0, 10) : '',
      resolutionNotes: ticket.resolutionNotes || ''
    })
  }

  const saveEdit = async () => {
    if (!editingTicket) return
    try {
      if (editingTicket.rawId) {
        await api.patch(`/tickets/${editingTicket.rawId}`, {
          ...(editForm.customerId ? { customerId: editForm.customerId } : {}),
          equipmentId: editForm.equipmentId || null,
          problemTypeId: editForm.problemTypeId || null,
          status: editForm.status,
          priority: editForm.priority,
          serviceType: editForm.serviceType,
          reason: editForm.reason,
          serviceOrderNumber: editForm.serviceOrderNumber,
          scheduledDate: editForm.scheduledDate ? new Date(editForm.scheduledDate).toISOString() : null,
          resolutionNotes: editForm.resolutionNotes
        })
      }
      toast.success(`Ticket #${editingTicket.id} actualizado`)
      setEditingTicket(null)
      onSaved()
    } catch {
      toast.error('Error al actualizar el ticket en el servidor')
    }
  }

  /** "Eliminar": pasa el ticket a Cancelado (no se borra). */
  const cancelTicket = async (ticket: TicketItem): Promise<boolean> => {
    if (!ticket.rawId) return false
    try {
      await api.patch(`/tickets/${ticket.rawId}`, { status: 'CANCELLED' })
      toast.success(`Ticket #${ticket.id} eliminado (quedó como Cancelado)`)
      onSaved()

      return true
    } catch {
      toast.error('No se pudo eliminar el ticket')

      return false
    }
  }

  const saveQuickEdit = async (onDone?: () => void) => {
    if (!quickEdit) return
    setIsSavingQuickEdit(true)
    const { ticket, field, selectedValue } = quickEdit
    try {
      if (ticket.rawId) await api.patch(`/tickets/${ticket.rawId}`, { [field]: selectedValue })
      toast.success(`Ticket #${ticket.id} actualizado`)
      setQuickEdit(null)
      onDone?.()
      onSaved()
    } catch {
      toast.error('Error al actualizar el ticket')
    } finally {
      setIsSavingQuickEdit(false)
    }
  }

  return {
    order: { ticket: orderModalTicket, serviceOrderInput, whatsappMessageInput, isSendingOrder },
    openOrderModal,
    closeOrderModal: () => setOrderModalTicket(null),
    changeOrderNumber,
    setWhatsappMessageInput,
    sendOrderToWhatsApp,
    editingTicket,
    editForm,
    setEditForm,
    openEdit,
    closeEdit: () => setEditingTicket(null),
    saveEdit,
    quickEdit,
    setQuickEdit,
    isSavingQuickEdit,
    saveQuickEdit,
    cancelTicket
  }
}
