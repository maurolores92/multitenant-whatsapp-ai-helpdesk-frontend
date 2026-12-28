export type ContractKind = 'SUBSCRIBER' | 'TYM' | 'RENTAL' | 'OTHER'
export type CustomerOrigin = 'erp' | 'whatsapp'

/** Tipo de contrato del ERP (tipo de máquina, ej. "CLIENTE ABONADO 2") con su clase. */
export interface ContractTypeTag {
  name: string
  kind: ContractKind
}

/** Tipo de contrato sincronizado, con cuántos equipos lo tienen (filtro del listado). */
export interface ContractTypeOption extends ContractTypeTag {
  equipmentsCount: number
}

export const ALL_CONTRACT_TYPES = 'ALL'

/** Opción "Sin contrato" del filtro: clientes del ERP que ya no tienen equipos (no salen en "Todos"). */
export const NO_CONTRACT = 'NONE'

type ChipColor = 'primary' | 'warning' | 'secondary' | 'success' | 'error' | 'info'

export const CONTRACT_KIND_META: Record<ContractKind, { label: string; color: ChipColor }> = {
  SUBSCRIBER: { label: 'Abonado', color: 'primary' },
  TYM: { label: 'TyM', color: 'warning' },
  RENTAL: { label: 'Alquilado', color: 'success' },
  OTHER: { label: 'Otro', color: 'secondary' }
}

export const CONTRACT_STATUS_META: Record<string, { label: string; color: ChipColor }> = {
  ACTIVE: { label: 'Activo', color: 'success' },
  SUSPENDED: { label: 'Suspendido', color: 'error' },
  CANCELLED: { label: 'Cancelado', color: 'secondary' }
}

export interface ErpCustomerItem {
  id: string
  externalCode: string | null
  name: string
  companyName: string | null
  cuit: string | null
  phone: string | null
  locality: string | null
  equipmentsCount: number
  openTicketsCount: number
  contractKinds: ContractKind[]
  contractTypes: ContractTypeTag[]
}

export interface ErpCustomersPage {
  items: ErpCustomerItem[]
  total: number
  lastSyncAt: string | null
  lastSyncStatus: string | null
}

export interface ContractItem {
  id: number | null
  status: string | null
  isColor: boolean
  fixedCopies: number | null
  contractTypeName: string | null
  startDate: string | null
  endDate: string | null
}

export interface EquipmentContract {
  contractTypeName: string | null
  contractKind: ContractKind
  includesTechnicalService: boolean
  includesParts: boolean
  includesToner: boolean
  contractStatus: string | null
  fixedCopies: number | null
  contracts: ContractItem[]
  syncedAt: string
}

/** Lo que cubre el equipo para la IA y la derivación: la excepción manda sobre el contrato del ERP. */
export interface EffectiveCoverage {
  technicalService: boolean
  parts: boolean
  toner: boolean
  hasOverride: boolean
}

/** Excepción de cobertura cargada en WhatsApp IA (null en un ítem = según el ERP). */
export interface EquipmentCoverageOverride {
  includesTechnicalService: boolean | null
  includesParts: boolean | null
  includesToner: boolean | null
  note: string | null
  updatedAt: string
}

export interface CustomerEquipment {
  id: string

  /** false: máquina del ERP que todavía no tiene equipo en WhatsApp IA (no admite excepciones) */
  isLocalEquipment: boolean
  name: string
  brand: string | null
  model: string | null
  serialNumber: string | null
  internalCode: string | null
  status: string
  address: string | null
  location: string | null
  contract: EquipmentContract | null
  coverage: EffectiveCoverage | null
  coverageOverride: EquipmentCoverageOverride | null
}

export interface CustomerTicket {
  id: string
  title: string
  category: 'TECHNICAL_SUPPORT' | 'SUPPLIES'
  status: string
  serviceOrderNumber: string | null
  createdAt: string
  equipmentName: string | null
}

export interface ErpCustomerDetail {
  id: string
  externalCode: string | null
  name: string
  companyName: string | null
  cuit: string | null
  phone: string | null
  email: string | null
  address: string | null
  locality: string | null
  notes: string | null
  updatedAt: string
  equipments: CustomerEquipment[]
  tickets: CustomerTicket[]
}

export const formatDate = (value: string | null, withTime = false) =>
  value
    ? new Date(value).toLocaleString('es-AR', {
        timeZone: 'America/Argentina/Buenos_Aires',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {})
      })
    : '—'
