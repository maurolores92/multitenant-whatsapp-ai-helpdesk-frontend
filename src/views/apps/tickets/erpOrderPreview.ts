// ** Types
import { TicketItem, TicketPriority } from './types'

/** Tipo de orden que se crea en el ERP (mismo criterio que el ERP). */
export type ErpOrderCategoryLabel = 'Común' | 'Trabajo Remoto' | 'Sin ID'

export interface ErpOrderPreview {
  category: ErpOrderCategoryLabel
  priority: string
  customer: string
  equipment: string
  problem: string

  /** Avisos para el operador antes de confirmar (ej. la orden queda Sin ID). */
  warnings: string[]
}

/** Prioridad tal como queda en el ERP: Crítica pasa a Urgente. */
const ERP_PRIORITY_LABEL: Record<TicketPriority, string> = {
  CRITICAL: 'Urgente',
  HIGH: 'Alta',
  MEDIUM: 'Media',
  LOW: 'Baja'
}

export const resolveErpOrderCategory = (ticket: TicketItem): ErpOrderCategoryLabel => {
  if (ticket.serviceType === 'REMOTE_WHATSAPP') return 'Trabajo Remoto'

  return ticket.equipmentErpId ? 'Común' : 'Sin ID'
}

/** Equipo por su ID (el "ID del Equipo" del ERP, igual en WhatsApp IA) y su modelo. */
const describeErpEquipment = (ticket: TicketItem): string => {
  const id = ticket.equipmentInternalCode || ticket.equipmentErpId
  const model = ticket.equipmentModel && ticket.equipmentModel !== '—' ? ticket.equipmentModel : ''

  return model ? `ID ${id} · ${model}` : `ID ${id}`
}

/**
 * Observación que se propone para la orden (el operador la puede editar). Igual a la que arma el ERP
 * si no se envía ninguna; el contacto no va acá sino en "Pedido por" y "Teléfono del Solicitante".
 */
export const buildErpOrderNote = (ticket: TicketItem, operatorName: string): string =>
  [
    `Orden generada desde WhatsApp IA (ticket ${ticket.id}) por ${operatorName.trim() || 'Operador de WhatsApp IA'}.`,
    ticket.title.trim(),
    (ticket.description || '').trim()
  ]
    .filter(Boolean)
    .join('\n')

/** Resumen de lo que se va a enviar al ERP, para confirmar antes de crear la orden. */
export const buildErpOrderPreview = (ticket: TicketItem): ErpOrderPreview => {
  const warnings: string[] = []
  const category = resolveErpOrderCategory(ticket)

  if (!ticket.customerCode) {
    warnings.push('El cliente no está registrado en el ERP: la orden lleva su nombre como dato manual.')
  }
  if (!ticket.equipmentErpId) {
    warnings.push(
      category === 'Sin ID'
        ? 'El equipo no viene del ERP: la orden se crea "Sin ID" y hay que completar el equipo en el ERP.'
        : 'El equipo no viene del ERP: la orden se crea sin equipo.'
    )
  }

  const equipment = ticket.equipmentErpId
    ? describeErpEquipment(ticket)
    : ticket.reportedEquipment
      ? `Informado por el cliente: ${ticket.reportedEquipment}`
      : 'Sin equipo del ERP'

  return {
    category,
    priority: ERP_PRIORITY_LABEL[ticket.priority] ?? 'Media',
    customer: ticket.customerCode ? `${ticket.companyName} [${ticket.customerCode}]` : ticket.companyName,
    equipment,
    problem: ticket.problemTypeName || 'Sin problema asignado',
    warnings
  }
}

/** El botón solo aparece en tickets abiertos que todavía no tienen orden. */
export const canGenerateErpOrder = (ticket: TicketItem): boolean =>
  Boolean(ticket.rawId) && !ticket.serviceOrderNumber && ticket.status !== 'RESOLVED' && ticket.status !== 'CANCELLED'
