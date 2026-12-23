import { OutreachTemplateMessage } from './types'

/** Plantilla aprobada en Meta, tal como la devuelve GET /agents/:id/accounting-outreach/templates. */
export interface OutreachTemplateOption {
  name: string
  languageCode: string
  category: string
  body: string
  usesClientName: boolean
  supported: boolean
  unsupportedReason: string | null
}

/** Una misma plantilla puede estar aprobada en varios idiomas: se identifica por nombre + idioma. */
export const templateKey = (value: { name?: string; templateName?: string; languageCode: string }) =>
  `${value.name ?? value.templateName ?? ''}|${value.languageCode}`

/** Opción que corresponde al mensaje guardado, o undefined si ya no figura aprobada en Meta. */
export const findTemplateOption = (options: OutreachTemplateOption[], message: OutreachTemplateMessage) =>
  options.find(option => templateKey(option) === templateKey(message))

/** Mensaje que se guarda al elegir una plantilla: nombre, idioma y texto exactos de Meta. */
export const toTemplateMessage = (option: OutreachTemplateOption): OutreachTemplateMessage => ({
  templateName: option.name,
  languageCode: option.languageCode,
  body: option.body
})
