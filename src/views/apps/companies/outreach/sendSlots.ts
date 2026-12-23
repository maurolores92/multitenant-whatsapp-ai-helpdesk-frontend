/** Un minuto antes de medianoche: tope para sugerir el horario siguiente */
const LAST_MINUTE = 23 * 60 + 59

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number)

  return hours * 60 + minutes
}

const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

/**
 * Cuándo sale el envío N.º `index` (0 = mensaje inicial) a un cliente que no responde:
 * los mensajes avanzan de a uno por horario y, al terminar los horarios del día, siguen al día siguiente.
 */
export const describeSlot = (index: number, sendTimes: string[]) => {
  const perDay = Math.max(sendTimes.length, 1)

  return { day: Math.floor(index / perDay) + 1, time: sendTimes[index % perDay] ?? '' }
}

/** Horario que se propone al agregar un envío: una hora después del último (sin pasar las 23:59). */
export const nextSendTime = (sendTimes: string[]) => {
  const last = sendTimes[sendTimes.length - 1]
  if (!last || !/^\d{2}:\d{2}$/.test(last)) return '09:00'

  return toTime(Math.min(toMinutes(last) + 60, LAST_MINUTE))
}

/** Los horarios del día tienen que ir en orden: así cada tarjeta muestra la hora real de su envío. */
export const isAscending = (sendTimes: string[]) => sendTimes.every((time, i) => i === 0 || time > sendTimes[i - 1])
