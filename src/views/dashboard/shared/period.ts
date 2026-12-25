export type DashboardPeriodKey = 'month' | 'last_month' | 'last_30_days' | 'custom'

/** Período elegido en un dashboard. En "custom", desde y hasta son días "aaaa-mm-dd" (incluidos). */
export interface DashboardPeriod {
  period: DashboardPeriodKey
  from?: string
  to?: string
}

export const DEFAULT_PERIOD: DashboardPeriod = { period: 'month' }

export const PERIOD_OPTIONS: { value: DashboardPeriodKey; label: string; comparison: string }[] = [
  { value: 'month', label: 'Este mes', comparison: 'vs. los mismos días del mes anterior' },
  { value: 'last_month', label: 'Mes anterior', comparison: 'vs. el mes previo' },
  { value: 'last_30_days', label: 'Últimos 30 días', comparison: 'vs. los 30 días previos' },
  { value: 'custom', label: 'Personalizado', comparison: 'vs. el mismo largo justo antes' }
]

export const periodLabel = (period: DashboardPeriod) =>
  PERIOD_OPTIONS.find(option => option.value === period.period)?.label ?? ''

export const comparisonLabel = (period: DashboardPeriod) =>
  PERIOD_OPTIONS.find(option => option.value === period.period)?.comparison ?? ''

/** Un rango personalizado está completo y en orden (si no, no se consulta). */
export const isPeriodReady = (period: DashboardPeriod) =>
  period.period !== 'custom' || Boolean(period.from && period.to && period.from <= period.to)

/** "period=custom&from=...&to=..." para la API. */
export const periodQuery = (period: DashboardPeriod) => {
  const params = new URLSearchParams({ period: period.period })
  if (period.period === 'custom') {
    if (period.from) params.set('from', period.from)
    if (period.to) params.set('to', period.to)
  }

  return params.toString()
}

export interface Change {
  direction: 'up' | 'down' | 'flat'

  /** Variación porcentual; null si antes era 0 (no hay base para comparar) */
  percent: number | null
}

/** Variación contra el período anterior, sin inventar porcentajes cuando antes no había nada. */
export const describeChange = (current: number, previous: number): Change => {
  if (current === previous) return { direction: 'flat', percent: 0 }
  const direction = current > previous ? 'up' : 'down'
  if (previous === 0) return { direction, percent: null }

  return { direction, percent: Math.round(((current - previous) / previous) * 100) }
}
