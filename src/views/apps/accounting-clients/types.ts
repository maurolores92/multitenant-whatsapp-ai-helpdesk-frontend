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
  createdAt: string
}

export type RepliedFilter = 'ALL' | 'yes' | 'no'

export type StatusFilter = 'ALL' | 'active' | 'inactive' | 'opted_out'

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
