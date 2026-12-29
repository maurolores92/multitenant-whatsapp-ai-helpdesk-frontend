// ** Types & Helpers
import { CollectionVisit, CollectionVisitFormValues } from 'src/views/apps/collection-visits/types'
import { argentinaToday } from 'src/views/apps/collection-visits/visitFormatters'

// Agenda de cobros de ejemplo para la demo (datos inventados). Las fechas se calculan desde hoy.
const DAY = 86_400_000

/** Día hábil a `offset` días hábiles de hoy (negativo: hacia atrás), como "AAAA-MM-DD". */
const businessDay = (offset: number) => {
  const date = new Date(`${argentinaToday()}T12:00:00Z`)
  let remaining = Math.abs(offset)
  if (offset === 0) while ([0, 6].includes(date.getUTCDay())) date.setTime(date.getTime() + DAY)
  while (remaining > 0) {
    date.setTime(date.getTime() + Math.sign(offset) * DAY)
    if (![0, 6].includes(date.getUTCDay())) remaining--
  }

  return date.toISOString().slice(0, 10)
}

const ago = (days: number) => new Date(Date.now() - days * DAY).toISOString()

const base = {
  conversationId: null,
  contactPhone: null,
  notes: null,
  collectorName: null,
  collectedAmount: null,
  resultNotes: null,
  closedAt: null,
  createdByAi: true
}

const createVisits = (): CollectionVisit[] => [
  {
    ...base,
    id: 'visit-1',
    clientCode: 'C0101',
    businessName: 'Distribuidora del Sur SRL',
    scheduledDate: businessDay(0),
    timeFrom: '09:00',
    timeTo: '12:00',
    address: 'AV. COLÓN 2450, MAR DEL PLATA (CP 7600)',
    contactName: 'Laura Gómez',
    contactPhone: '223 555-0101',
    paymentMethod: 'CASH',
    amount: 482300,
    notes: 'Preguntar por administración, primer piso.',
    collectorName: 'Jorge',
    status: 'SCHEDULED',
    createdAt: ago(2),
    updatedAt: ago(1)
  },
  {
    ...base,
    id: 'visit-2',
    clientCode: 'C0215',
    businessName: 'Estudio Contable Rivas & Asoc.',
    scheduledDate: businessDay(0),
    timeFrom: '14:00',
    timeTo: '17:00',
    address: 'SAN MARTÍN 3120, MAR DEL PLATA (CP 7600)',
    contactName: 'Martín Rivas',
    paymentMethod: 'CHECK',
    amount: 150000,
    status: 'SCHEDULED',
    createdAt: ago(1),
    updatedAt: ago(1)
  },
  {
    ...base,
    id: 'visit-3',
    clientCode: 'C0330',
    businessName: 'Papelera Atlántica SA',
    scheduledDate: businessDay(2),
    timeFrom: '10:00',
    timeTo: '13:00',
    address: 'JUJUY 1315, MAR DEL PLATA (CP 7600)',
    contactName: 'Recepción',
    paymentMethod: 'TRANSFER',
    amount: 96400,
    notes: 'Paga el total; pide el recibo impreso.',
    status: 'SCHEDULED',
    createdAt: ago(0.5),
    updatedAt: ago(0.5)
  },
  {
    ...base,
    id: 'visit-4',
    clientCode: 'C0412',
    businessName: 'Colegio San Andrés',
    scheduledDate: businessDay(-1),
    timeFrom: '08:00',
    timeTo: '11:00',
    address: 'BOLÍVAR 2200, MAR DEL PLATA (CP 7600)',
    contactName: 'Tesorería',
    paymentMethod: 'CASH',
    amount: 210000,
    collectorName: 'Jorge',
    status: 'SCHEDULED',
    createdAt: ago(4),
    updatedAt: ago(4)
  },
  {
    ...base,
    id: 'visit-5',
    clientCode: 'C0508',
    businessName: 'Inmobiliaria Costa Azul',
    scheduledDate: businessDay(-2),
    timeFrom: '15:00',
    timeTo: '18:00',
    address: 'GÜEMES 2890, MAR DEL PLATA (CP 7600)',
    contactName: 'Carla',
    paymentMethod: 'CASH',
    amount: 75000,
    collectorName: 'Jorge',
    collectedAmount: 75000,
    resultNotes: 'Cobrado en efectivo, se entregó recibo.',
    status: 'COLLECTED',
    closedAt: ago(2),
    createdAt: ago(5),
    updatedAt: ago(2)
  }
]

let visits: CollectionVisit[] | null = null

export const getDemoCollectionVisits = () => (visits ??= createVisits())

export const updateDemoCollectionVisit = (id: string, values: Partial<CollectionVisitFormValues>) => {
  const list = getDemoCollectionVisits()
  const index = list.findIndex(visit => visit.id === id)
  if (index < 0) return null
  const current = list[index]
  const status = values.status ?? current.status
  const updated: CollectionVisit = {
    ...current,
    ...values,
    contactPhone: values.contactPhone === undefined ? current.contactPhone : values.contactPhone || null,
    collectorName: values.collectorName === undefined ? current.collectorName : values.collectorName || null,
    notes: values.notes === undefined ? current.notes : values.notes || null,
    resultNotes: values.resultNotes === undefined ? current.resultNotes : values.resultNotes || null,
    collectedAmount: values.collectedAmount ?? (status === 'COLLECTED' ? current.collectedAmount : null),
    closedAt: status === 'SCHEDULED' ? null : (current.closedAt ?? new Date().toISOString()),
    status,
    updatedAt: new Date().toISOString()
  }
  list[index] = updated

  return updated
}
