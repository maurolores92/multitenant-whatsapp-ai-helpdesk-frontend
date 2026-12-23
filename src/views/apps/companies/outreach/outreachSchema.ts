import * as yup from 'yup'
import { MAX_SEND_DAYS, MAX_SEND_TIMES } from './types'
import { isAscending } from './sendSlots'

const TIME_OF_DAY = /^([01]\d|2[0-3]):[0-5]\d$/
const TEMPLATE_NAME = /^[a-z0-9_]*$/

const templateMessageSchema = yup.object({
  templateName: yup
    .string()
    .trim()
    .matches(TEMPLATE_NAME, 'Solo minúsculas, números y guion bajo (como figura en Meta)')
    .default(''),
  languageCode: yup
    .string()
    .trim()
    .matches(/^[a-z]{2}(_[A-Z]{2})?$/, 'Ej: es_AR o es')
    .default('es_AR'),
  body: yup.string().max(1024, 'Máximo 1024 caracteres').default('')
})

/**
 * Validación de formatos del formulario. Que todo esté completo para activar los envíos lo valida el backend,
 * que responde qué falta.
 */
export const outreachSchema = yup.object({
  isEnabled: yup.boolean().required(),
  firstSendDay: yup.number().typeError('Ingresá un día').integer().min(1, 'Entre 1 y 28').max(28, 'Entre 1 y 28').required(),
  sendDays: yup
    .number()
    .typeError('Ingresá los días')
    .integer()
    .min(1, 'Mínimo 1')
    .max(MAX_SEND_DAYS, `Máximo ${MAX_SEND_DAYS}`)
    .required()
    .test('within-month', 'La campaña debe terminar a más tardar el día 28', (value, ctx) => {
      return !value || Number(ctx.parent.firstSendDay) + value - 1 <= 28
    }),
  sendTimes: yup
    .array(yup.string().matches(TIME_OF_DAY, 'Formato HH:mm').required('Obligatorio'))
    .min(1, 'Configurá al menos un horario')
    .max(MAX_SEND_TIMES, `Máximo ${MAX_SEND_TIMES} horarios`)
    .test('ascending', 'Cada envío tiene que ser más tarde que el anterior', value => !value || isAscending(value))
    .required(),
  messages: yup.object({
    initial: templateMessageSchema,
    insistences: yup.array(templateMessageSchema).default([]),
    final: yup.object({ body: yup.string().max(1024, 'Máximo 1024 caracteres').default('') })
  })
})
