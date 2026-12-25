const AR_TIME_ZONE = 'America/Argentina/Buenos_Aires'

const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre'
]

const MONTH_KEY = /^\d{4}-(0[1-9]|1[0-2])$/

/** Mes actual en hora argentina: "aaaa-mm" */
export const currentMonthKey = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: AR_TIME_ZONE, year: 'numeric', month: '2-digit' })
    .format(now)
    .slice(0, 7)

/** "2026-12" + delta meses */
export const shiftMonth = (monthKey: string, delta: number) => {
  const [year, month] = monthKey.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1 + delta, 1))

  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
}

/** "2026-11" -> "Noviembre 2026" */
export const monthLabel = (monthKey: string) =>
  `${MONTH_NAMES[Number(monthKey.slice(5, 7)) - 1]} ${monthKey.slice(0, 4)}`

/** Los últimos `count` meses, del más reciente (el actual) al más viejo. */
export const reportMonthOptions = (now = new Date(), count = 12) => {
  const current = currentMonthKey(now)

  return Array.from({ length: count }, (_, index) => {
    const key = shiftMonth(current, -index)

    return { key, label: index === 0 ? `${monthLabel(key)} (en curso)` : monthLabel(key) }
  })
}

/** Mes pedido en la url si es válido y no es futuro; si no, el mes anterior (el último cerrado). */
export const resolveReportMonth = (value: unknown, now = new Date()) => {
  const current = currentMonthKey(now)
  if (typeof value === 'string' && MONTH_KEY.test(value) && value <= current) return value

  return shiftMonth(current, -1)
}

/** Query de los endpoints de dashboard para un mes calendario */
export const reportPeriodQuery = (monthKey: string) => `period=calendar_month&month=${monthKey}`
