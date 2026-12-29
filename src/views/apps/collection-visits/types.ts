export type CollectionVisitStatus = 'SCHEDULED' | 'COLLECTED' | 'NOT_COLLECTED' | 'CANCELLED'
export type CollectionPaymentMethod = 'CASH' | 'CHECK' | 'TRANSFER'

/** Visita de cobro a domicilio (GET /collections/visits). */
export interface CollectionVisit {
  id: string
  clientCode: string
  businessName: string
  conversationId: string | null

  /** Día de la visita, "AAAA-MM-DD" (calendario argentino) */
  scheduledDate: string
  timeFrom: string
  timeTo: string
  address: string
  contactName: string
  contactPhone: string | null
  paymentMethod: CollectionPaymentMethod

  /** Lo que el cliente dijo que va a pagar */
  amount: number
  notes: string | null
  status: CollectionVisitStatus

  /** Quién va a cobrar (una persona, no un usuario del sistema) */
  collectorName: string | null
  collectedAmount: number | null
  resultNotes: string | null
  closedAt: string | null
  createdByAi: boolean
  createdAt: string
  updatedAt: string
}

/** Valores del formulario de gestión de una visita. */
export interface CollectionVisitFormValues {
  status: CollectionVisitStatus
  scheduledDate: string
  timeFrom: string
  timeTo: string
  address: string
  contactName: string
  contactPhone: string
  paymentMethod: CollectionPaymentMethod
  amount: number
  collectorName: string
  collectedAmount: number | null
  notes: string
  resultNotes: string
}

/** Qué visitas mostrar en el listado. */
export type CollectionVisitView = 'UPCOMING' | 'TODAY' | 'OVERDUE' | 'CLOSED' | 'ALL'
