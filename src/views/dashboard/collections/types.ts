import { ModuleLine } from '../shared/types'

/** Respuesta de /dashboard/collections. Cada sección llega en null si el usuario no tiene su permiso. */
export interface CollectionsDashboardSummary {
  generatedAt: string
  lines: ModuleLine[] | null
  chats: { waiting: number } | null

  /** Cartera (deuda, clientes con deuda, recupero): llega con la sincronización de estados de cuenta */
  portfolio: null
}
