// ** Third Party Imports
import * as yup from 'yup'

// ** Types
import { CollectionPaymentMethod, CollectionVisitStatus } from './types'

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

const optionalAmount = yup
  .number()
  .transform((value: number, original: unknown) => (original === '' || Number.isNaN(value) ? null : value))
  .nullable()

/** Validación del formulario de gestión de una visita (igual que el backend). */
export const visitFormSchema = yup.object({
  status: yup
    .mixed<CollectionVisitStatus>()
    .oneOf(['SCHEDULED', 'COLLECTED', 'NOT_COLLECTED', 'CANCELLED'])
    .required('Elegí el estado'),
  scheduledDate: yup
    .string()
    .required('La fecha es obligatoria')
    .matches(/^\d{4}-\d{2}-\d{2}$/, 'Ingresá una fecha válida'),
  timeFrom: yup.string().required('Indicá desde qué hora').matches(TIME, 'Hora inválida'),
  timeTo: yup
    .string()
    .required('Indicá hasta qué hora')
    .matches(TIME, 'Hora inválida')
    .test('after-from', 'Tiene que ser posterior al inicio', (value, ctx) => !value || value > ctx.parent.timeFrom),
  address: yup.string().trim().required('El domicilio es obligatorio').max(300, 'Máximo 300 caracteres'),
  contactName: yup.string().trim().required('Indicá quién atiende').max(120, 'Máximo 120 caracteres'),
  contactPhone: yup.string().trim().max(40, 'Máximo 40 caracteres').default(''),
  paymentMethod: yup
    .mixed<CollectionPaymentMethod>()
    .oneOf(['CASH', 'CHECK', 'TRANSFER'])
    .required('Elegí la forma de pago'),
  amount: yup
    .number()
    .typeError('Ingresá el monto')
    .required('Ingresá el monto')
    .min(0.01, 'El monto tiene que ser mayor a cero'),
  collectorName: yup.string().trim().max(120, 'Máximo 120 caracteres').default(''),
  collectedAmount: optionalAmount.min(0, 'No puede ser negativo').default(null),
  notes: yup.string().trim().max(500, 'Máximo 500 caracteres').default(''),
  resultNotes: yup.string().trim().max(500, 'Máximo 500 caracteres').default('')
})
