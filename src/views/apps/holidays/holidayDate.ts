export interface HolidayItem {
  id: string

  /** Día del calendario, "aaaa-mm-dd". */
  date: string
  name: string
}

/** "2027-01-01" -> "viernes, 1 de enero de 2027". Al mediodía, para que la zona horaria no cambie el día. */
export const formatHolidayDate = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

/** Hoy en Argentina, "aaaa-mm-dd": primer día que se puede cargar. */
export const todayInArgentina = (now = new Date()) =>
  now.toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' })
