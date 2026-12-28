// ** Types
import {
  TICKET_PRIORITY_META,
  TICKET_REASON_META,
  TicketPriority,
  TicketReason,
  TicketServiceType
} from '../tickets/types'

export type ChatEvaluationAction = 'CREATE' | 'APPEND_NOTES' | 'NONE'

/** Respuesta de POST /chat/conversations/:id/ai-evaluation: lo que haría la IA, todavía sin crear nada. */
export interface ChatEvaluationPreview {
  evaluationId: string | null
  action: ChatEvaluationAction
  explanation: string | null
  ticket: {
    category: string
    reason: string
    ticketReason: TicketReason
    priority: TicketPriority
    serviceType: TicketServiceType
    equipment: string | null
    problemType: string | null
    diagnosticSummary: string
  } | null
  existingTicket: { id: string; code: string; title: string } | null
}

export interface ChatEvaluationResult {
  ticketId: string
  code: string
  category: string
}

const CATEGORY_LABEL: Record<string, string> = {
  TECHNICAL_SUPPORT: 'Soporte Técnico',
  SUPPLIES: 'Insumos'
}

const SERVICE_TYPE_LABEL: Record<TicketServiceType, string> = {
  ONSITE_PHYSICAL: 'Visita presencial',
  REMOTE_WHATSAPP: 'Remoto por WhatsApp'
}

/** Filas del ticket propuesto, en español, para mostrarle al operador antes de confirmar. */
export const describeProposedTicket = (ticket: NonNullable<ChatEvaluationPreview['ticket']>) => [
  { label: 'Módulo', value: CATEGORY_LABEL[ticket.category] ?? ticket.category },
  { label: 'Motivo', value: TICKET_REASON_META[ticket.ticketReason]?.label ?? ticket.ticketReason },
  { label: 'Prioridad', value: TICKET_PRIORITY_META[ticket.priority]?.label ?? ticket.priority },
  { label: 'Atención', value: SERVICE_TYPE_LABEL[ticket.serviceType] ?? ticket.serviceType },
  { label: 'Equipo', value: ticket.equipment || 'Sin equipo identificado' },
  { label: 'Problema', value: ticket.problemType || 'Sin tipo de problema del ERP' }
]

/** Título y botón del diálogo según lo que propuso la IA. */
export const describeEvaluationAction = (preview: ChatEvaluationPreview) => {
  if (preview.action === 'CREATE') return { title: 'La IA crearía este ticket', confirmLabel: 'Crear ticket' }
  if (preview.action === 'APPEND_NOTES') {
    return {
      title: `La IA agregaría una nota al Ticket #${preview.existingTicket?.code ?? ''}`,
      confirmLabel: 'Agregar nota'
    }
  }

  return { title: 'La IA no crearía ningún ticket', confirmLabel: null }
}

/** Aviso al confirmar. */
export const describeEvaluationResult = (action: ChatEvaluationAction, result: ChatEvaluationResult) =>
  action === 'APPEND_NOTES'
    ? `Nota agregada al Ticket #${result.code}`
    : `Ticket #${result.code} creado en ${CATEGORY_LABEL[result.category] ?? result.category}`
