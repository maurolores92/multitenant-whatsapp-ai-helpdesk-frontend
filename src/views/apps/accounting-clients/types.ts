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
  createdAt: string
}

export type RepliedFilter = 'ALL' | 'yes' | 'no'

export type StatusFilter = 'ALL' | 'active' | 'inactive'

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
