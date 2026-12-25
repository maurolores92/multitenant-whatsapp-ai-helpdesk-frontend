import { DashboardPeriodKey } from '../period'

export type ImpactArea = 'TECHNICAL_SERVICE' | 'ACCOUNTING'

export interface SavingsBreakdownItem {
  key: string
  label: string
  count: number
  minutesPerTask: number
  totalMinutes: number
}

export interface ModuleImpact {
  area: ImpactArea
  current: { items: SavingsBreakdownItem[]; totalMinutes: number; hours: number; money: number | null }
  previous: { totalMinutes: number; hours: number; money: number | null }

  /** Chats que la IA atendió fuera del horario laboral (solo Soporte Técnico) */
  offHours: { current: number; previous: number } | null
}

export interface AiImpactSummary {
  generatedAt: string
  period: { key: DashboardPeriodKey; from: string; to: string; previousFrom: string; previousTo: string }
  settings: { hasMoney: boolean; hourlyCost: number | null; workStartMinutes: number; workEndMinutes: number }
  modules: ModuleImpact[]
  totals: {
    current: { hours: number; money: number | null }
    previous: { hours: number; money: number | null }
  }
}

export const IMPACT_AREA_META: Record<ImpactArea, { label: string; icon: string; dashboard: string; subject: string }> = {
  TECHNICAL_SERVICE: {
    label: 'Soporte Técnico',
    icon: 'tabler:headset',
    dashboard: '/dashboard/technical-service',
    subject: 'technical-dashboard'
  },
  ACCOUNTING: {
    label: 'Contadores',
    icon: 'tabler:calculator',
    dashboard: '/dashboard/accounting',
    subject: 'accounting-dashboard'
  }
}

/** 480 -> "08:00" */
export const minutesToTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
