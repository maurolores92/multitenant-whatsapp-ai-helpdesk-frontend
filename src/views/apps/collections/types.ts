/** Un cliente del ERP con deuda (GET /collections/debtors). */
export interface CollectionDebtor {
  customerId: string

  /** ID del cliente en el ERP de HelpCopies */
  erpCustomerId: string | null
  businessName: string
  overdueAmount: number
  totalBalance: number

  /** Días desde el comprobante vencido más antiguo */
  daysOverdue: number
  lastContactAt: string | null
}

export interface CollectionDebtorsList {
  items: CollectionDebtor[]
  total: number

  /** Última sincronización de estados de cuenta (null: todavía no se sincronizó) */
  syncedAt: string | null
}
