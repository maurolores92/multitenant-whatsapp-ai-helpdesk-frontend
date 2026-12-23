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
export const MAX_SEND_TIMES = 4

/** Mensajes programados por ciclo: inicial + 2 insistencias, uno por horario de envío */
export const MAX_OUTREACH_MESSAGES = 3
export const DEFAULT_AUTO_REPLY = 'Muchas gracias por responder.'

/** Cuántos mensajes alcanza a recibir un cliente con esta programación (uno por horario, hasta 3). */
export const reachableMessages = (sendDays: number, sendTimesCount: number) =>
  Math.min(MAX_OUTREACH_MESSAGES, Math.max(sendDays, 1) * Math.max(sendTimesCount, 1))

export const emptyTemplateMessage = (): OutreachTemplateMessage => ({ templateName: '', languageCode: 'es_AR', body: '' })
