// ** React Imports
import { useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs
import api from 'src/configs/api'

// ** Types
import { ConversationItem } from './types'
import { ServiceOrderNoticeResponse, showServiceOrderNoticeResult } from '../tickets/serviceOrderNoticeFeedback'

const buildOrderMessage = (conv: ConversationItem | null, orderNum: string) => {
  if (!conv) return ''

  // Sin equipo identificado (ej. cliente no registrado) el mensaje no menciona equipo
  const equipment = conv.equipments[0]
  const hasSerialNumber = Boolean(equipment?.serialNumber && equipment.serialNumber !== '—')
  const equipmentText = equipment
    ? ` sobre el equipo *${equipment.name}*${hasSerialNumber ? ` (S/N: ${equipment.serialNumber})` : ''}`
    : ''

  return `Estimado/a ${conv.customer.name}, le informamos que se ha generado la *Orden de Servicio N° ${
    orderNum.trim() || '######'
  }* para la atención técnica de su reclamo${equipmentText}. Muchas gracias.`
}

/**
 * Aviso por WhatsApp de la Orden de Servicio generada (solo Soporte Técnico).
 */
export const useServiceOrderNotice = (activeConv: ConversationItem | null) => {
  const [open, setOpen] = useState<boolean>(false)
  const [serviceOrderInput, setServiceOrderInput] = useState<string>('')
  const [whatsappMessageInput, setWhatsappMessageInput] = useState<string>('')
  const [isSendingOrder, setIsSendingOrder] = useState<boolean>(false)

  const openDialog = () => {
    const existing = activeConv?.ticket?.serviceOrderNumber || ''
    setServiceOrderInput(existing)
    setWhatsappMessageInput(buildOrderMessage(activeConv, existing))
    setOpen(true)
  }

  const changeOrder = (value: string) => {
    setServiceOrderInput(value)
    setWhatsappMessageInput(buildOrderMessage(activeConv, value))
  }

  const submit = async () => {
    const orderNum = serviceOrderInput.trim()
    if (!activeConv?.ticket?.id || !orderNum) {
      toast.error('La conversación no tiene un ticket asociado')

      return
    }
    setIsSendingOrder(true)
    try {
      const res = await api.post<ServiceOrderNoticeResponse>(`/tickets/${activeConv.ticket.id}/notify-service-order`, {
        serviceOrderNumber: orderNum,
        customMessage: whatsappMessageInput.trim()
      })
      setOpen(false)
      showServiceOrderNoticeResult(orderNum, res.data)
    } catch {
      toast.error('No se pudo notificar la orden al servidor')
    } finally {
      setIsSendingOrder(false)
    }
  }

  return {
    open,
    close: () => setOpen(false),
    openDialog,
    serviceOrderInput,
    whatsappMessageInput,
    setWhatsappMessageInput,
    changeOrder,
    isSendingOrder,
    submit
  }
}
