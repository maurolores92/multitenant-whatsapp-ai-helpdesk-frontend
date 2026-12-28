// ** Types
import { CustomerEquipment, EquipmentCoverageOverride } from './types'

/** Opción de cada ítem en el formulario: según el ERP, incluye o no incluye. */
export type CoverageChoice = 'ERP' | 'YES' | 'NO'

export type CoverageItemKey = 'includesTechnicalService' | 'includesParts' | 'includesToner'

export interface CoverageOverrideForm {
  includesTechnicalService: CoverageChoice
  includesParts: CoverageChoice
  includesToner: CoverageChoice
  note: string
}

export const COVERAGE_ITEMS: Array<{ key: CoverageItemKey; label: string; icon: string }> = [
  { key: 'includesTechnicalService', label: 'Servicio técnico', icon: 'tabler:tool' },
  { key: 'includesParts', label: 'Repuestos', icon: 'tabler:settings' },
  { key: 'includesToner', label: 'Tóner', icon: 'tabler:droplet' }
]

const toChoice = (value: boolean | null | undefined): CoverageChoice =>
  value === true ? 'YES' : value === false ? 'NO' : 'ERP'

const toValue = (choice: CoverageChoice): boolean | null => (choice === 'ERP' ? null : choice === 'YES')

/** Valores iniciales del formulario a partir de la excepción guardada (sin excepción: todo según el ERP). */
export const toCoverageForm = (override: EquipmentCoverageOverride | null): CoverageOverrideForm => ({
  includesTechnicalService: toChoice(override?.includesTechnicalService),
  includesParts: toChoice(override?.includesParts),
  includesToner: toChoice(override?.includesToner),
  note: override?.note ?? ''
})

/** Cuerpo del PUT: con los tres ítems "según el ERP" el backend borra la excepción. */
export const toCoveragePayload = (form: CoverageOverrideForm) => ({
  includesTechnicalService: toValue(form.includesTechnicalService),
  includesParts: toValue(form.includesParts),
  includesToner: toValue(form.includesToner),
  note: form.note.trim() || null
})

/**
 * Qué dice el contrato del ERP para un ítem, sin excepciones: un alquilado incluye todo, un TyM nada
 * y un Abonado (u otro tipo) lo que marque el ERP. null si el equipo no tiene datos de contrato.
 */
export const contractIncludes = (equipment: CustomerEquipment, key: CoverageItemKey): boolean | null => {
  const contract = equipment.contract
  if (!contract) return null
  if (contract.contractKind === 'RENTAL') return true
  if (contract.contractKind === 'TYM') return false

  return contract[key]
}
