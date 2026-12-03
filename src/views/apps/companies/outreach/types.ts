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

export const emptyTemplateMessage = (): OutreachTemplateMessage => ({ templateName: '', languageCode: 'es_AR', body: '' })
