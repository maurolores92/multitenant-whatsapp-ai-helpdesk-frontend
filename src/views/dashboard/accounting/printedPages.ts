import { describeChange } from '../shared/period'

export interface PagesMonth {
  month: string
  pages: number
  clients: number
}

export interface TopPrintingClient {
  clientId: string
  name: string
  phone: string
  pages: number
  previousPages: number | null
}

/** GET /dashboard/accounting/pages (null sin el permiso de Clientes Contadores) */
export interface AccountingPagesResponse {
  generatedAt: string
  pages: {
    currentMonth: string
    months: PagesMonth[]
    decreased: number
    top: TopPrintingClient[]
  } | null
}

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

/** "2026-12" -> "dic 26" */
export const formatMonthKey = (monthKey: string) =>
  `${MONTHS[Number(monthKey.slice(5, 7)) - 1]} ${monthKey.slice(2, 4)}`

/**
 * Mes a destacar: el actual si ya hay datos; si todavía nadie mandó, el anterior (completo).
 * La comparación es contra el mes previo al destacado.
 */
export const pickHighlightedMonth = (months: PagesMonth[]) => {
  const last = months.at(-1)
  if (!last) return null
  const index = last.clients > 0 || months.length < 2 ? months.length - 1 : months.length - 2
  const highlighted = months[index]
  const previous = months[index - 1] ?? null

  return {
    ...highlighted,
    isCurrent: index === months.length - 1,
    change: previous ? describeChange(highlighted.pages, previous.pages) : null
  }
}
