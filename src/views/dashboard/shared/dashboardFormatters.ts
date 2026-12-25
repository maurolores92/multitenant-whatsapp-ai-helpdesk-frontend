const AR_TIME_ZONE = 'America/Argentina/Buenos_Aires'

/** "03/12 14:05" en hora argentina. */
export const formatDateTime = (value?: string | null) =>
  value
    ? new Date(value).toLocaleString('es-AR', {
        timeZone: AR_TIME_ZONE,
        hourCycle: 'h23',
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    : '—'

/** "hace 5 min", "hace 2 h", "hace 3 días". */
export const formatElapsed = (value?: string | null, now = Date.now()) => {
  if (!value) return '—'
  const minutes = Math.max(0, Math.round((now - new Date(value).getTime()) / 60000))
  if (minutes < 60) return `hace ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 48) return `hace ${hours} h`

  return `hace ${Math.round(hours / 24)} días`
}

/** Porcentaje entero; sin base devuelve null para no mostrar un 0% engañoso. */
export const percentage = (part: number, total: number) => (total > 0 ? Math.round((part / total) * 100) : null)

/** "2026-12-03" -> "03/12" */
export const formatDayKey = (dayKey: string) => `${dayKey.slice(8, 10)}/${dayKey.slice(5, 7)}`

const DECIMAL = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 })
const MONEY = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })

/** Jornada laboral con la que se expresan las horas ahorradas */
export const WORKDAY_HOURS = 8

/** "12,5 h" */
export const formatHours = (hours: number) => `${DECIMAL.format(hours)} h`

/** "≈ 1,6 jornadas de 8 h" (o null si es menos de un décimo de jornada) */
export const formatWorkdays = (hours: number) => {
  const days = hours / WORKDAY_HOURS
  if (days < 0.1) return null

  return `≈ ${DECIMAL.format(days)} ${days >= 0.95 && days < 1.05 ? 'jornada' : 'jornadas'} de ${WORKDAY_HOURS} h`
}

/** "$ 125.000" */
export const formatMoney = (value: number) => MONEY.format(value)

/** "8" / "1,5" */
export const formatDecimal = (value: number) => DECIMAL.format(value)
