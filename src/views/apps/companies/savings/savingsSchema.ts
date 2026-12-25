import * as yup from 'yup'
import { MAX_TASK_MINUTES } from './types'

const TIME_OF_DAY = /^([01]\d|2[0-3]):[0-5]\d$/

/** Validación del formulario de ahorro de la IA (el backend vuelve a validar todo). */
export const savingsSchema = yup.object({
  hourlyCost: yup
    .number()
    .typeError('Ingresá un monto')
    .integer('Sin centavos')
    .min(0, 'No puede ser negativo')
    .max(100_000_000, 'Monto demasiado alto')
    .required(),
  workStart: yup.string().matches(TIME_OF_DAY, 'Formato HH:mm').required(),
  workEnd: yup
    .string()
    .matches(TIME_OF_DAY, 'Formato HH:mm')
    .required()
    .test('after-start', 'Tiene que ser después del inicio', (value, ctx) => !value || value > ctx.parent.workStart),
  tasks: yup
    .array(
      yup.object({
        key: yup.string().required(),
        minutes: yup
          .number()
          .typeError('Ingresá los minutos')
          .min(0, 'Mínimo 0')
          .max(MAX_TASK_MINUTES, `Máximo ${MAX_TASK_MINUTES}`)
          .required()
      })
    )
    .required()
})
