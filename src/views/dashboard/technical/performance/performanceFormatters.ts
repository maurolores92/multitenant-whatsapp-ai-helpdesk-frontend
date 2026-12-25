import { formatDecimal } from '../../shared/dashboardFormatters'
import { Change, describeChange } from '../../shared/period'

/** 45 -> "45 s", 720 -> "12 min", 4800 -> "1 h 20 min" */
export const formatDuration = (seconds: number | null) => {
  if (seconds === null) return '—'
  if (seconds < 60) return `${Math.round(seconds)} s`
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60

  return rest ? `${hours} h ${rest} min` : `${hours} h`
}

/** 4.5 -> "4,5 h"; 60 -> "2,5 días" */
export const formatResolution = (hours: number | null) => {
  if (hours === null) return '—'
  if (hours < 48) return `${formatDecimal(hours)} h`

  return `${formatDecimal(Math.round((hours / 24) * 10) / 10)} días`
}

/** Variación solo si hay dato en los dos períodos (si no, no se muestra la comparación). */
export const changeOrNull = (current: number | null, previous: number | null): Change | null =>
  current === null || previous === null ? null : describeChange(current, previous)

export const WEEKDAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

/** "lunes de 9 a 10 h" */
export const describeSlot = (weekday: number, hour: number) =>
  `${WEEKDAYS[weekday].toLowerCase()} de ${hour} a ${hour + 1} h`

/** La franja (lunes a viernes, de inicio a fin) está dentro del horario laboral. */
export const isWorkSlot = (weekday: number, hour: number, workHours: { startMinutes: number; endMinutes: number }) =>
  weekday < 5 && hour * 60 >= workHours.startMinutes && (hour + 1) * 60 <= workHours.endMinutes

/** Porcentaje (0-100) de consultas fuera del horario laboral; null sin consultas. */
export const offHoursShare = (counts: number[][], workHours: { startMinutes: number; endMinutes: number }) => {
  let total = 0
  let outside = 0
  counts.forEach((hours, weekday) =>
    hours.forEach((count, hour) => {
      total += count
      if (!isWorkSlot(weekday, hour, workHours)) outside += count
    })
  )

  return total ? Math.round((outside / total) * 100) : null
}
