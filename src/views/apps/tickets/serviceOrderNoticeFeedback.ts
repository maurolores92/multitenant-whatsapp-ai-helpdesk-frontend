// ** Third Party Imports
import toast from 'react-hot-toast'

/** Respuesta de POST /tickets/:id/notify-service-order (deliveryStatus null = ticket sin chat o línea sin configurar). */
export interface ServiceOrderNoticeResponse {
  deliveryStatus: 'SENT' | 'FAILED' | null
}

/** Avisa al operador si la orden llegó a WhatsApp o si Meta rechazó el envío. */
export const showServiceOrderNoticeResult = (orderNumber: string, response?: ServiceOrderNoticeResponse) => {
  if (response?.deliveryStatus === 'FAILED') {
    toast.error(
      `La Orden N° ${orderNumber} quedó vinculada, pero WhatsApp rechazó el mensaje. Revisá el detalle en el chat.`
    )

    return
  }
  if (response?.deliveryStatus === 'SENT') {
    toast.success(`Orden de Servicio N° ${orderNumber} enviada por WhatsApp`)

    return
  }
  toast.success(`Orden de Servicio N° ${orderNumber} vinculada al ticket`)
}
