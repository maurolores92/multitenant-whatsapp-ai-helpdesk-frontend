import { TicketReason, TicketStatus } from 'src/views/apps/tickets/types'
import { ModuleLine } from '../shared/types'

export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
export type OpenConversationStatus = 'BOT_HANDLING' | 'WAITING_AGENT' | 'AGENT_HANDLING'

export interface WaitingChat {
  id: string
  updatedAt: string
  aiDiagnostic?: string | null
  customer: { name?: string | null; phone: string }
}

export interface ConversationSeriesPoint {
  day: string
  aiOnly: number
  withHuman: number
}

export interface DashboardTicket {
  id: string
  title: string
  status: TicketStatus
  priority: TicketPriority
  reason: TicketReason
  serviceType: 'REMOTE_WHATSAPP' | 'ONSITE_PHYSICAL'
  serviceOrderNumber?: string | null
  createdAt: string
  customer?: { name?: string | null } | null
  equipment?: { name?: string | null; serialNumber?: string | null } | null
}

export interface TechnicalDashboardSummary {
  generatedAt: string
  chats: {
    open: Partial<Record<OpenConversationStatus, number>>
    waiting: WaitingChat[]

    /** Del período elegido */
    resolved: number
    resolvedByAi: number

    /** Chats cerrados en los que la IA armó un ticket que llegó a Atendida o Resuelta (no incluye resolvedByAi) */
    derivedByAi: number
    previous: { resolved: number; resolvedByAi: number; derivedByAi: number }
    series: ConversationSeriesPoint[]
  } | null
  tickets: {
    open: Partial<Record<TicketStatus, number>>

    /** Del período elegido */
    created: number
    resolved: number
    previous: { created: number; resolved: number }
    byReason: { reason: TicketReason; count: number }[]
    urgent: DashboardTicket[]
    recent: DashboardTicket[]
  } | null
  lines: ModuleLine[] | null
}

export const PRIORITY_META: Record<TicketPriority, { label: string; color: 'error' | 'warning' | 'info' | 'secondary' }> = {
  CRITICAL: { label: 'Crítica', color: 'error' },
  HIGH: { label: 'Alta', color: 'warning' },
  MEDIUM: { label: 'Media', color: 'info' },
  LOW: { label: 'Baja', color: 'secondary' }
}

export const sumValues = (record: Partial<Record<string, number>>) =>
  Object.values(record).reduce<number>((total, value) => total + (value ?? 0), 0)
