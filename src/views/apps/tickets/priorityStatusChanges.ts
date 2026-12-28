// ** Types
import { TicketItem } from './types'
import type { PriorityStatusValues } from './TicketPriorityStatusModal'

/** Solo los campos que cambiaron (vacío = no hay nada que guardar). */
export const buildPriorityStatusChanges = (
  ticket: Pick<TicketItem, 'priority' | 'status'>,
  values: PriorityStatusValues
): Partial<PriorityStatusValues> => ({
  ...(values.priority !== ticket.priority && { priority: values.priority }),
  ...(values.status !== ticket.status && { status: values.status })
})
