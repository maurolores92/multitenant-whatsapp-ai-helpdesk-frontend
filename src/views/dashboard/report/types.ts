import { CollectionCurvePoint } from '../accounting/types'
import { TopPrintingClient } from '../accounting/printedPages'

export type CounterSource = 'WHATSAPP' | 'OPERATOR' | 'AI_PHOTO'

/** GET /dashboard/accounting/report?month=aaaa-mm (report null sin el permiso de Clientes Contadores) */
export interface AccountingReportResponse {
  generatedAt: string
  report: {
    month: string
    previousMonth: string
    isPartial: boolean

    /** Clientes activos hoy (el sistema no guarda el padrón de cada mes) */
    activeClients: number
    received: number
    previousReceived: number
    bySource: Record<CounterSource, number>
    messages: { current: number; previous: number }
    collectionCurve: CollectionCurvePoint[]
    pages: {
      pages: number
      clients: number
      previousPages: number
      decreased: number
      top: TopPrintingClient[]
    }
    missingCount: number
    missing: { id: string; name: string; phone: string }[]
  } | null
}

export const SOURCE_META: Record<CounterSource, { label: string; color: 'success' | 'primary' | 'secondary' }> = {
  WHATSAPP: { label: 'Escrito por el cliente en WhatsApp', color: 'success' },
  AI_PHOTO: { label: 'Leído de una foto por la IA', color: 'primary' },
  OPERATOR: { label: 'Cargado por un operador', color: 'secondary' }
}
