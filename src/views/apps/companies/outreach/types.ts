export interface OutreachTemplateMessage {
  templateName: string
  languageCode: string
  body: string
}

export interface OutreachFormValues {
  isEnabled: boolean
  firstSendDay: number
  sendDays: number
  sendTimes: string[]
  messages: {
    initial: OutreachTemplateMessage
    insistences: OutreachTemplateMessage[]
    final: { body: string }
  }
}

export interface OutreachConfig extends OutreachFormValues {
  lastRunAt?: string | null
  lastRunSummary?: string | null
}

export const MAX_SEND_DAYS = 10

/** Hasta un horario por hora del día (igual que el backend) */
export const MAX_SEND_TIMES = 24

/** Plantillas que se configuran: inicial + 2 insistencias. Los envíos no tienen tope: uno por horario */
export const MAX_TEMPLATE_MESSAGES = 3
export const DEFAULT_AUTO_REPLY = '¡Gracias! Registramos el contador {{contador}}.'

/** Envíos de la campaña por cliente que no responde: uno por cada horario de cada día. */
export const totalSends = (sendDays: number, sendTimesCount: number) =>
  Math.max(sendDays, 1) * Math.max(sendTimesCount, 1)

/** Plantillas a configurar (hasta 3); si hay más horarios, se repite la última insistencia. */
export const requiredTemplateMessages = (sendDays: number, sendTimesCount: number) =>
  Math.min(MAX_TEMPLATE_MESSAGES, totalSends(sendDays, sendTimesCount))

export const emptyTemplateMessage = (): OutreachTemplateMessage => ({ templateName: '', languageCode: 'es_AR', body: '' })
