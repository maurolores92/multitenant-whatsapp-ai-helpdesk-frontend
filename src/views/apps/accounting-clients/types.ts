export interface AccountingClientItem {
  id: string
  name: string
  phone: string
  notes?: string | null
  isActive: boolean
  aiMessageCount: number
  unansweredCount: number
  hasReplied: boolean
  lastAiMessageAt?: string | null
  lastReplyAt?: string | null

  /** Pidió la baja: no recibe recordatorios hasta darse de alta */
  optedOutAt?: string | null
  optOutOrigin?: 'WHATSAPP' | 'OPERATOR' | null

  /** Mandó el contador este mes: ya no se le escribe en el ciclo */
  counterReceivedAt?: string | null

  /** Mandó una foto o un archivo este mes y todavía no se cargó el contador */
  pendingMediaAt?: string | null

  /** Contadores del mes en curso (puede mandar varios: uno por máquina) */
  counterReadings?: AccountingCounterReading[]

  /** Contadores del mes anterior, para ver la diferencia */
  previousCounterReadings?: AccountingCounterReading[]
  createdAt: string
}

export interface AccountingCounterReading {
  id: string
  value: number
  source: 'WHATSAPP' | 'OPERATOR' | 'AI_PHOTO'

  /** PENDING_REVIEW: dudoso o leído de una foto por la IA; no cuenta hasta que se confirme */
  status?: 'CONFIRMED' | 'PENDING_REVIEW'
  reviewReason?: string | null
  createdAt: string
}

/** Solo los confirmados cuentan para el mes (los por revisar esperan al operador) */
export const isConfirmedReading = (reading: AccountingCounterReading) => reading.status !== 'PENDING_REVIEW'

export const COUNTER_SOURCE_LABEL: Record<AccountingCounterReading['source'], string> = {
  WHATSAPP: 'Por WhatsApp',
  OPERATOR: 'Cargado a mano',
  AI_PHOTO: 'Leído de la foto (IA)'
}

/** Contador con separador de miles: 45.320 */
export const formatCounter = (value: number) => value.toLocaleString('es-AR')

export type StatusFilter = 'ALL' | 'active' | 'inactive' | 'opted_out'

/** Filtros rápidos del mes: faltan, fotos por revisar, respondieron sin dato, listos */
export type StageFilter = 'ALL' | 'missing' | 'media' | 'no_data' | 'done'

/** Totales de cada filtro rápido */
export interface AccountingClientsSummary {
  missing: number
  media: number
  noData: number
  done: number
}

/** Mensaje que mandó el cliente (texto, foto, archivo o audio) */
export interface AccountingClientMessage {
  id: string
  content: string
  mediaUrl?: string | null
  mediaType?: string | null
  createdAt: string
}

export interface AccountingClientFormValues {
  name: string
  phone: string
  notes: string
}

export interface AccountingClientsPage {
  items: AccountingClientItem[]
  total: number
}

export interface ImportRowError {
  row: number
  message: string
}

export interface AccountingClientsImportResult {
  totalRows: number
  created: number
  updated: number
  errors: ImportRowError[]
}
