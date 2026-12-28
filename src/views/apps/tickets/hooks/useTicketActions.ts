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
  TicketSingleQuickEditField,
  TicketReason,
  TicketServiceType,
  TicketStatus
} from '../types'
import { describeTicketEquipment } from '../ticketMapper'
import { ServiceOrderNoticeResponse, showServiceOrderNoticeResult } from '../serviceOrderNoticeFeedback'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import { buildPriorityStatusChanges } from '../priorityStatusChanges'
import type { PriorityStatusValues } from '../TicketPriorityStatusModal'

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
  field: TicketSingleQuickEditField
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

interface GeneratedErpOrder {
  serviceOrderNumber: string
  created: boolean
}

/**
 * Acciones sobre un ticket: generar la orden en el ERP, notificar orden de servicio, edición completa,
 * edición rápida y eliminar (cancelar).
 */
export const useTicketActions = (onSaved: () => void) => {
  const [orderModalTicket, setOrderModalTicket] = useState<TicketItem | null>(null)
  const [erpOrderTicket, setErpOrderTicket] = useState<TicketItem | null>(null)
  const [serviceOrderInput, setServiceOrderInput] = useState('')
  const [whatsappMessageInput, setWhatsappMessageInput] = useState('')
  const [isSendingOrder, setIsSendingOrder] = useState(false)

  const [editingTicket, setEditingTicket] = useState<TicketItem | null>(null)
  const [editForm, setEditForm] = useState<TicketEditForm>(EMPTY_EDIT_FORM)

  const [quickEdit, setQuickEdit] = useState<QuickEditState | null>(null)
  const [priorityStatusTicket, setPriorityStatusTicket] = useState<TicketItem | null>(null)
  const [isSavingQuickEdit, setIsSavingQuickEdit] = useState(false)

  const openOrderModal = (ticket: TicketItem) => {
    const initial = ticket.serviceOrderNumber || ''
    setOrderModalTicket(ticket)
    setServiceOrderInput(initial)
    setWhatsappMessageInput(buildOrderMessage(ticket, initial))
  }

  /** Crea la orden en el ERP y abre "Generar Orden de Servicio" con el número para avisar al cliente. */
  const generateErpOrder = async (ticket: TicketItem): Promise<boolean> => {
    if (!ticket.rawId) return false
    try {
      const { data } = await api.post<GeneratedErpOrder>(`/tickets/${ticket.rawId}/erp-service-order`)
      toast.success(
        data.created
          ? `Orden de servicio N° ${data.serviceOrderNumber} creada en el ERP`
          : `El ticket ya tenía la orden N° ${data.serviceOrderNumber} en el ERP`
      )
      setErpOrderTicket(null)
      openOrderModal({ ...ticket, serviceOrderNumber: data.serviceOrderNumber })
      onSaved()

      return true
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo crear la orden en el ERP'))

      return false
    }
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

  /** Prioridad o estado abren el modal conjunto; motivo y modalidad, la edición de un campo. */
  const openQuickEdit = (ticket: TicketItem, field: TicketQuickEditField) => {
    if (field === 'priority' || field === 'status') {
      setPriorityStatusTicket(ticket)

      return
    }
    setQuickEdit({ ticket, field, selectedValue: ticket[field] })
  }

  const savePriorityStatus = async (
    ticket: TicketItem,
    values: PriorityStatusValues,
    onDone?: () => void
  ): Promise<boolean> => {
    const changes = buildPriorityStatusChanges(ticket, values)
    if (!ticket.rawId || Object.keys(changes).length === 0) {
      setPriorityStatusTicket(null)

      return true
    }
    try {
      await api.patch(`/tickets/${ticket.rawId}`, changes)
      toast.success(`Ticket #${ticket.id} actualizado`)
      setPriorityStatusTicket(null)
      onDone?.()
      onSaved()

      return true
    } catch {
      toast.error('Error al actualizar el ticket')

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
    erpOrderTicket,
    openErpOrder: setErpOrderTicket,
    closeErpOrder: () => setErpOrderTicket(null),
    generateErpOrder,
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
    openQuickEdit,
    priorityStatusTicket,
    closePriorityStatus: () => setPriorityStatusTicket(null),
    savePriorityStatus,
    isSavingQuickEdit,
    saveQuickEdit,
    cancelTicket
  }
}
