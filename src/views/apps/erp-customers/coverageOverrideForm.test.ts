import { describe, expect, it } from 'vitest'

import { contractIncludes, toCoverageForm, toCoveragePayload } from './coverageOverrideForm'
import { CustomerEquipment, EquipmentContract } from './types'

const contract = (overrides: Partial<EquipmentContract>): EquipmentContract => ({
  contractTypeName: 'CLIENTE ABONADO 1',
  contractKind: 'SUBSCRIBER',
  includesTechnicalService: true,
  includesParts: false,
  includesToner: false,
  contractStatus: 'ACTIVE',
  fixedCopies: 3000,
  contracts: [],
  syncedAt: '2026-12-28T03:00:00.000Z',
  ...overrides
})

const equipmentWith = (value: EquipmentContract | null) => ({ contract: value }) as CustomerEquipment

describe('formulario de excepción de cobertura', () => {
  it('sin excepción todo queda "según el ERP" y al guardar así se borra', () => {
    const form = toCoverageForm(null)

    expect(form).toEqual({
      includesTechnicalService: 'ERP',
      includesParts: 'ERP',
      includesToner: 'ERP',
      note: ''
    })
    expect(toCoveragePayload(form)).toEqual({
      includesTechnicalService: null,
      includesParts: null,
      includesToner: null,
      note: null
    })
  })

  it('convierte incluye / no incluye y limpia la nota', () => {
    expect(
      toCoveragePayload({
        includesTechnicalService: 'ERP',
        includesParts: 'NO',
        includesToner: 'YES',
        note: '  Tóner bonificado  '
      })
    ).toEqual({
      includesTechnicalService: null,
      includesParts: false,
      includesToner: true,
      note: 'Tóner bonificado'
    })
  })

  it('carga la excepción guardada', () => {
    expect(
      toCoverageForm({
        includesTechnicalService: null,
        includesParts: true,
        includesToner: false,
        note: 'Acuerdo comercial',
        updatedAt: '2026-12-28T12:00:00.000Z'
      })
    ).toEqual({
      includesTechnicalService: 'ERP',
      includesParts: 'YES',
      includesToner: 'NO',
      note: 'Acuerdo comercial'
    })
  })
})

describe('qué dice el contrato del ERP', () => {
  it('un alquilado incluye todo y un TyM nada', () => {
    expect(contractIncludes(equipmentWith(contract({ contractKind: 'RENTAL' })), 'includesToner')).toBe(true)
    expect(
      contractIncludes(equipmentWith(contract({ contractKind: 'TYM', includesToner: true })), 'includesToner')
    ).toBe(false)
  })

  it('un abonado sigue sus casillas del ERP, y sin contrato no se sabe', () => {
    const subscriber = equipmentWith(contract({}))

    expect(contractIncludes(subscriber, 'includesTechnicalService')).toBe(true)
    expect(contractIncludes(subscriber, 'includesParts')).toBe(false)
    expect(contractIncludes(equipmentWith(null), 'includesToner')).toBeNull()
  })
})
