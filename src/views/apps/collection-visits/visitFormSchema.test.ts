import { describe, expect, it } from 'vitest'

import { visitFormSchema } from './visitFormSchema'

const VALID = {
  status: 'SCHEDULED',
  scheduledDate: '2026-12-30',
  timeFrom: '09:00',
  timeTo: '12:00',
  address: 'JUJUY 1315, MAR DEL PLATA',
  contactName: 'Laura',
  contactPhone: '',
  paymentMethod: 'CASH',
  amount: 320000,
  collectorName: '',
  collectedAmount: '',
  notes: '',
  resultNotes: ''
}

const errorsOf = async (values: Record<string, unknown>) => {
  try {
    await visitFormSchema.validate(values, { abortEarly: false })

    return []
  } catch (error) {
    return (error as { errors: string[] }).errors
  }
}

describe('visitFormSchema', () => {
  it('acepta una visita completa y deja vacío el monto cobrado', async () => {
    expect(await errorsOf(VALID)).toEqual([])
    expect((await visitFormSchema.validate(VALID)).collectedAmount).toBeNull()
  })

  it('pide una franja válida, domicilio, contacto y monto', async () => {
    const errors = await errorsOf({ ...VALID, timeTo: '08:00', address: ' ', contactName: '', amount: 0 })

    expect(errors).toEqual([
      'Tiene que ser posterior al inicio',
      'El domicilio es obligatorio',
      'Indicá quién atiende',
      'El monto tiene que ser mayor a cero'
    ])
  })
})
