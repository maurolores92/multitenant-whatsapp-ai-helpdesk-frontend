import { ModuleLine } from '../shared/types'

/** Respuesta de /dashboard/collections. Cada sección llega en null si el usuario no tiene su permiso. */
export interface CollectionsDashboardSummary {
  generatedAt: string
  lines: ModuleLine[] | null
  chats: { waiting: number } | null

  /** Cartera: deuda de HC y BK por separado y clientes con deuda (copia diaria de los estados de cuenta) */
  portfolio: CollectionsPortfolio | null
}

export interface CollectionsPortfolio {
  hcBalance: number
  bkBalance: number
  totalBalance: number

  /** Clientes distintos con deuda (quien debe en HC y en BK cuenta una vez) */
  debtorsCount: number
  syncedAt: { hc: string | null; bk: string | null }
}
