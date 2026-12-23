// ** Types
import { AccountingClientItem, AccountingCounterReading, isConfirmedReading } from './types'

export type AccountingClientStatusKey =
  | 'opted_out'
  | 'inactive'
  | 'review'
  | 'counter'
  | 'media'
  | 'no_data'
  | 'waiting'

export interface AccountingClientStatus {
  key: AccountingClientStatusKey
  label: string
  icon: string
  color: 'success' | 'warning' | 'info' | 'secondary' | 'error'
  hint: string
}

const STATUSES: Record<AccountingClientStatusKey, AccountingClientStatus> = {
  opted_out: {
    key: 'opted_out',
    label: 'Dado de baja',
    icon: 'tabler:bell-off',
    color: 'error',
    hint: 'Pidió no recibir mensajes'
  },
  inactive: {
    key: 'inactive',
    label: 'Inactivo',
    icon: 'tabler:player-pause',
    color: 'secondary',
    hint: 'Los envíos están pausados para este cliente'
  },
  review: {
    key: 'review',
    label: 'Contador por revisar',
    icon: 'tabler:eye-check',
    color: 'info',
    hint: 'Hay un contador dudoso o leído de una foto por la IA: confirmalo o borralo'
  },
  counter: {
    key: 'counter',
    label: 'Contador recibido',
    icon: 'tabler:circle-check-filled',
    color: 'success',
    hint: 'Ya mandó el contador: no se le escribe más este mes'
  },
  media: {
    key: 'media',
    label: 'Foto por revisar',
    icon: 'tabler:photo-filled',
    color: 'info',
    hint: 'Mandó una foto o un archivo: abrila y cargá el contador'
  },
  no_data: {
    key: 'no_data',
    label: 'Respondió sin dato',
    icon: 'tabler:message-circle-filled',
    color: 'warning',
    hint: 'Respondió sin el contador: hoy no se le escribe más, mañana sí'
  },
  waiting: {
    key: 'waiting',
    label: 'Sin respuesta',
    icon: 'tabler:clock-filled',
    color: 'secondary',
    hint: 'Todavía no respondió este mes'
  }
}

/**
 * Estado del mes de un Cliente Contador, en orden de prioridad: la baja manda, después lo que hay
 * que revisar, si ya está el contador, la pausa, si mandó foto, si respondió sin dato o si no respondió.
 */
export const getAccountingClientStatus = (client: AccountingClientItem): AccountingClientStatus => {
  const readings = client.counterReadings ?? []
  if (client.optedOutAt) return STATUSES.opted_out
  if (readings.some(reading => !isConfirmedReading(reading))) return STATUSES.review
  if (client.counterReceivedAt || readings.some(isConfirmedReading)) return STATUSES.counter
  if (!client.isActive) return STATUSES.inactive
  if (client.pendingMediaAt) return STATUSES.media
  if (client.hasReplied) return STATUSES.no_data

  return STATUSES.waiting
}

export interface CounterComparison {
  previousTotal: number
  difference: number

  /** El total bajó respecto del mes anterior: posible error de carga o falta una máquina */
  isLower: boolean
}

const sumCounters = (readings: AccountingCounterReading[]) => readings.reduce((total, r) => total + r.value, 0)

/** Compara el total confirmado de este mes con el del anterior. Null si falta alguno de los dos. */
export const compareWithPreviousMonth = (
  current: AccountingCounterReading[] = [],
  previous: AccountingCounterReading[] = []
): CounterComparison | null => {
  const confirmed = current.filter(isConfirmedReading)
  if (confirmed.length === 0 || previous.length === 0) return null
  const previousTotal = sumCounters(previous)
  const difference = sumCounters(confirmed) - previousTotal

  return { previousTotal, difference, isLower: difference < 0 }
}

/** Diferencia con signo y separador de miles: +1.250 / -300 */
export const formatDifference = (value: number) => `${value > 0 ? '+' : ''}${value.toLocaleString('es-AR')}`
