import { ModuleLine } from '../shared/types'

export type CampaignPhase = 'NOT_CONFIGURED' | 'DISABLED' | 'UPCOMING' | 'RUNNING' | 'FINISHED'

export interface CampaignStatus {
  phase: CampaignPhase
  firstSendDay?: number
  lastDay?: number
  sendDays?: number
  sendTimes?: string[]
  nextSendAt: string | null
  lastRunAt?: string | null
  lastRunSummary?: string | null
  hasError: boolean
}

export interface DashboardAccountingClient {
  id: string
  name: string
  phone: string
  unansweredCount: number
  lastAiMessageAt?: string | null
  lastReplyAt?: string | null
  repliedAtLevel?: number | null
}

export interface AccountingDashboardSummary {
  generatedAt: string
  campaign: {
    status: CampaignStatus
    clients: {
      active: number
      inactive: number

      /** Pidieron la baja: no reciben recordatorios */
      optedOut: number
      replied: number

      /** Respondieron por WhatsApp y lo registró el sistema */
      repliedViaWhatsApp: number

      /** Marcados como respondidos en el Excel importado */
      repliedImported: number
      pending: number
    }
    repliesByLevel: { level: number | null; count: number }[]
    repliedTodayCount: number
    repliedToday: DashboardAccountingClient[]
    toCall: DashboardAccountingClient[]
  } | null
  chats: { open: number } | null
  lines: ModuleLine[] | null
}

export const CAMPAIGN_PHASE_META: Record<
  CampaignPhase,
  { label: string; color: 'secondary' | 'info' | 'success' | 'primary' }
> = {
  NOT_CONFIGURED: { label: 'Sin configurar', color: 'secondary' },
  DISABLED: { label: 'Desactivada', color: 'secondary' },
  UPCOMING: { label: 'Programada', color: 'info' },
  RUNNING: { label: 'En curso', color: 'success' },
  FINISHED: { label: 'Terminada este mes', color: 'primary' }
}

/** Nivel de la campaña: 0 = mensaje inicial, N = insistencia N; null = respondió sin mensaje previo. */
export const outreachLevelLabel = (level?: number | null) => {
  if (level === null || level === undefined) return 'Sin mensaje previo'

  return level === 0 ? 'Mensaje inicial' : `Insistencia nivel ${level}`
}
