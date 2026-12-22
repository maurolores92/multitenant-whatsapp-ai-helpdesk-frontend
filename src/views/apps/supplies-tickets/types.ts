import { CustomerRegistrationFilter, TicketPriority, TicketStatus } from 'src/views/apps/tickets/types'

export type SuppliesStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CANCELLED'

export interface SuppliesTicketItem {
  id: string
  rawId: string
  title: string
  description: string
  customerName: string
  companyName: string
  customerCode: string
  phone: string
  address: string
  equipmentName: string
  equipmentSn: string
  contractType: string
  reportedEquipment?: string
  isUnregistered: boolean
  priority: TicketPriority
  status: TicketStatus
  aiDiagnostic: string
  resolutionNotes: string
  conversationId?: string
  time: string
}

export type SuppliesRegistrationFilter = CustomerRegistrationFilter

export const SUPPLIES_STATUS_OPTIONS: Array<{
  value: SuppliesStatus
  label: string
  color: 'warning' | 'primary' | 'success' | 'secondary'
}> = [
  { value: 'OPEN', label: 'Pendiente', color: 'warning' },
  { value: 'IN_PROGRESS', label: 'En Gestión', color: 'primary' },
  { value: 'RESOLVED', label: 'Resuelto', color: 'success' },
  { value: 'CANCELLED', label: 'Cancelado', color: 'secondary' }
]

export const PRIORITY_META: Record<
  TicketPriority,
  { label: string; color: 'error' | 'warning' | 'info' | 'secondary' }
> = {
  CRITICAL: { label: 'Crítica', color: 'error' },
  HIGH: { label: 'Alta', color: 'warning' },
  MEDIUM: { label: 'Media', color: 'info' },
  LOW: { label: 'Baja', color: 'secondary' }
}

export const getSuppliesStatusMeta = (status: TicketStatus) =>
  SUPPLIES_STATUS_OPTIONS.find(opt => opt.value === status) ?? {
    value: 'IN_PROGRESS' as SuppliesStatus,
    label: 'En Gestión',
    color: 'primary' as const
  }

interface ApiSuppliesTicket {
  id: string
  title?: string
  description?: string
  customer?: {
    name?: string
    companyName?: string | null
    externalCode?: string | null
    phone?: string
    address?: string | null
  } | null
  equipment?: {
    name?: string
    serialNumber?: string | null
    specifications?: Record<string, any> | null
  } | null
  reportedEquipment?: string | null
  priority?: TicketPriority
  status?: TicketStatus
  aiDiagnostic?: string | null
  resolutionNotes?: string | null
  conversationId?: string | null
  createdAt: string
}

const MISSING = '—'

export const mapApiSuppliesTicket = (t: ApiSuppliesTicket): SuppliesTicketItem => {
  const customerName = t.customer?.name || MISSING
  const specs = t.equipment?.specifications && typeof t.equipment.specifications === 'object' ? t.equipment.specifications : null
  const contractType = typeof specs?.machineType === 'string' && specs.machineType.trim() ? specs.machineType.trim() : ''

  return {
    id: `INS-${t.id.slice(-4).toUpperCase()}`,
    rawId: t.id,
    title: t.title || 'Pedido de Insumos',
    description: t.description || '',
    customerName,
    companyName: t.customer?.companyName || customerName,
    customerCode: t.customer?.externalCode || '',
    phone: t.customer?.phone || MISSING,
    address: t.customer?.address || MISSING,
    equipmentName: t.equipment?.name || 'Sin equipo identificado',
    equipmentSn: t.equipment?.serialNumber || '',
    contractType,
    reportedEquipment: t.equipment ? undefined : t.reportedEquipment || undefined,
    isUnregistered: !t.customer?.externalCode,
    priority: t.priority || 'MEDIUM',
    status: t.status || 'OPEN',
    aiDiagnostic: t.aiDiagnostic || t.description || 'Sin detalle registrado.',
    resolutionNotes: t.resolutionNotes || '',
    conversationId: t.conversationId || undefined,
    time: new Date(t.createdAt).toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }
}
