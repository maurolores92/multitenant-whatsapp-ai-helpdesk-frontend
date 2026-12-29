// ** Types
import {
  CollectionPaymentMethod,
  CollectionVisit,
  CollectionVisitFormValues,
  CollectionVisitStatus,
  CollectionVisitView
} from './types'

type ChipColor = 'primary' | 'success' | 'error' | 'secondary' | 'warning' | 'info'

export const VISIT_STATUS_META: Record<CollectionVisitStatus, { label: string; color: ChipColor; icon: string }> = {
  SCHEDULED: { label: 'Programada', color: 'primary', icon: 'tabler:calendar-event' },
  COLLECTED: { label: 'Cobrada', color: 'success', icon: 'tabler:circle-check' },
  NOT_COLLECTED: { label: 'No cobrada', color: 'error', icon: 'tabler:circle-x' },
  CANCELLED: { label: 'Cancelada', color: 'secondary', icon: 'tabler:ban' }
}

export const VISIT_STATUS_OPTIONS = Object.entries(VISIT_STATUS_META).map(([value, meta]) => ({
  value: value as CollectionVisitStatus,
  label: meta.label
}))

export const PAYMENT_METHOD_META: Record<CollectionPaymentMethod, { label: string; icon: string }> = {
  CASH: { label: 'Efectivo', icon: 'tabler:cash' },
  CHECK: { label: 'Cheque', icon: 'tabler:writing-sign' },
  TRANSFER: { label: 'Transferencia', icon: 'tabler:building-bank' }
}

export const PAYMENT_METHOD_OPTIONS = Object.entries(PAYMENT_METHOD_META).map(([value, meta]) => ({
  value: value as CollectionPaymentMethod,
  label: meta.label
}))

export const VISIT_VIEW_OPTIONS: Array<{ value: CollectionVisitView; label: string }> = [
  { value: 'UPCOMING', label: 'Programadas' },
  { value: 'TODAY', label: 'Hoy' },
  { value: 'OVERDUE', label: 'Atrasadas' },
  { value: 'CLOSED', label: 'Cerradas' },
  { value: 'ALL', label: 'Todas' }
]

const WEEKDAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']

/** Día de hoy en Argentina como "AAAA-MM-DD" (mismo formato que la fecha de la visita). */
export const argentinaToday = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/Buenos_Aires',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(now)

/** "2026-12-30" -> "mié 30/12/2026" (sin correr el día por la zona horaria). */
export const formatVisitDate = (value: string) => {
  const [year, month, day] = value.split('-').map(Number)
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()]

  return `${weekday} ${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`
}

/** Una visita programada es de hoy, futura o quedó atrasada (pasó el día sin cerrarla). */
export const visitTiming = (visit: CollectionVisit, today: string): 'today' | 'upcoming' | 'overdue' | 'closed' => {
  if (visit.status !== 'SCHEDULED') return 'closed'
  if (visit.scheduledDate === today) return 'today'

  return visit.scheduledDate > today ? 'upcoming' : 'overdue'
}

/** Resumen para las tarjetas superiores. */
export const countVisits = (visits: CollectionVisit[], today: string) => {
  const month = today.slice(0, 7)
  const collectedThisMonth = visits.filter(
    visit =>
      visit.status === 'COLLECTED' && argentinaToday(new Date(visit.closedAt ?? visit.updatedAt)).startsWith(month)
  )

  return {
    today: visits.filter(visit => visitTiming(visit, today) === 'today').length,
    upcoming: visits.filter(visit => visitTiming(visit, today) === 'upcoming').length,
    overdue: visits.filter(visit => visitTiming(visit, today) === 'overdue').length,
    collectedAmount: collectedThisMonth.reduce((sum, visit) => sum + (visit.collectedAmount ?? visit.amount), 0),
    collectedCount: collectedThisMonth.length
  }
}

const matchesSearch = (visit: CollectionVisit, search: string) => {
  const term = search.trim().toLowerCase()
  if (!term) return true

  return [visit.businessName, visit.clientCode, visit.address, visit.contactName, visit.collectorName ?? ''].some(
    value => value.toLowerCase().includes(term)
  )
}

/**
 * Visitas a mostrar: las programadas por fecha y franja (las atrasadas primero) y las cerradas de la más
 * reciente a la más antigua.
 */
export const filterVisits = (visits: CollectionVisit[], view: CollectionVisitView, search: string, today: string) =>
  visits
    .filter(visit => {
      const timing = visitTiming(visit, today)
      if (view === 'UPCOMING' && timing === 'closed') return false
      if (view === 'TODAY' && timing !== 'today') return false
      if (view === 'OVERDUE' && timing !== 'overdue') return false
      if (view === 'CLOSED' && timing !== 'closed') return false

      return matchesSearch(visit, search)
    })
    .sort((a, b) => {
      const aClosed = a.status !== 'SCHEDULED'
      const bClosed = b.status !== 'SCHEDULED'
      if (aClosed !== bClosed) return aClosed ? 1 : -1
      if (aClosed) return (b.closedAt ?? b.updatedAt).localeCompare(a.closedAt ?? a.updatedAt)

      return `${a.scheduledDate} ${a.timeFrom}`.localeCompare(`${b.scheduledDate} ${b.timeFrom}`)
    })

/** Valores iniciales del formulario a partir de la visita guardada. */
export const toVisitFormValues = (visit: CollectionVisit): CollectionVisitFormValues => ({
  status: visit.status,
  scheduledDate: visit.scheduledDate,
  timeFrom: visit.timeFrom,
  timeTo: visit.timeTo,
  address: visit.address,
  contactName: visit.contactName,
  contactPhone: visit.contactPhone ?? '',
  paymentMethod: visit.paymentMethod,
  amount: visit.amount,
  collectorName: visit.collectorName ?? '',
  collectedAmount: visit.collectedAmount,
  notes: visit.notes ?? '',
  resultNotes: visit.resultNotes ?? ''
})

/** Lo que se envía al guardar: el monto cobrado solo cuenta si la visita quedó cobrada. */
export const toVisitPayload = (values: CollectionVisitFormValues) => {
  const { collectedAmount, ...rest } = values

  return {
    ...rest,
    ...(values.status === 'COLLECTED' ? { collectedAmount: collectedAmount ?? values.amount } : {})
  }
}

/** Abre la conversación de WhatsApp donde la IA coordinó la visita; sin conversación, la bandeja. */
export const visitChatLink = (conversationId: string | null) =>
  conversationId ? `/chat/collections?chat=${encodeURIComponent(conversationId)}` : '/chat/collections'
