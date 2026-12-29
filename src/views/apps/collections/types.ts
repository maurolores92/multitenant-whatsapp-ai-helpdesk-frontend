/** Empresa de Tango de la que viene la deuda. */
export type CollectionCompany = 'HC' | 'BK'

/** Deuda de un cliente en una empresa. */
export interface CompanyDebt {
  balance: number
  invoicesCount: number
  oldestDueAt: string | null
}

/** Un cliente con deuda (GET /collections/debtors), con lo que debe en HC y en BK por separado. */
export interface CollectionDebtor {
  clientCode: string // Código del cliente en el ERP (el mismo en HC y BK)
  businessName: string
  cuit: string | null
  hc: CompanyDebt | null
  bk: CompanyDebt | null
  totalBalance: number
  invoicesCount: number

  /** Días desde el vencimiento más antiguo */
  daysOverdue: number
}

export interface CollectionDebtorsList {
  items: CollectionDebtor[]
  total: number
  totals: { hc: number; bk: number; total: number }

  /** Última sincronización correcta de cada empresa (null: todavía no se sincronizó) */
  syncedAt: { hc: string | null; bk: string | null }
}

export interface StatementItem {
  code: string
  description: string
  quantity: number
  unitPrice: number
  discountPercent: number
  netAmount: number
}

export interface DebtorInvoice {
  voucherType: string
  voucherNumber: string
  issuedAt: string | null
  dueAt: string | null
  amount: number
  paidAmount: number
  pendingAmount: number // Negativo: saldo a favor del cliente
  status: string
  items: StatementItem[]
}

export interface DebtorCompanyDetail {
  company: CollectionCompany
  businessName: string
  tradeName: string | null
  phone: string | null
  email: string | null
  balance: number
  pendingTotal: number
  daysOverdue: number
  syncedAt: string
  invoices: DebtorInvoice[]
}

/** Estado de cuenta de un cliente (GET /collections/debtors/:clientCode). */
export interface CollectionDebtorDetail {
  clientCode: string
  businessName: string
  cuit: string | null

  /** Domicilio fiscal del ERP (el de HC si lo tiene); no lo traen las sincronizaciones viejas */
  address?: string | null
  totalBalance: number
  companies: DebtorCompanyDetail[]
}

/** Estado de la sincronización de una empresa (GET /tenants/:id/collections-sync). */
export interface CompanySyncStatus {
  company: CollectionCompany
  lastAttemptAt: string | null
  lastSuccessAt: string | null
  lastError: string | null
  accountsCount: number
}

/** Sincronización automática diaria: si está activa y a qué hora corre (hora argentina, "HH:mm"). */
export interface CollectionsSyncSettings {
  autoSyncEnabled: boolean
  syncTime: string
}

export interface CollectionsSyncSnapshot {
  running: boolean
  companies: CompanySyncStatus[]
  settings: CollectionsSyncSettings
}

export interface CompanySyncResult {
  company: CollectionCompany
  ok: boolean
  accounts: number
  error?: string
}
