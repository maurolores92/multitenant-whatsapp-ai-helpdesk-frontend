// ** Types
import { CustomerRegistrationFilter, TicketItem } from './types'

/** Se muestra cuando falta un dato: nunca se inventan valores que parezcan reales. */
export const MISSING_VALUE = '—'
export const NO_EQUIPMENT_LABEL = 'Sin equipo identificado'

interface ApiTicket {
  id?: string
  title?: string
  description?: string
  customerId?: string
  customer?: {
    name?: string
    companyName?: string | null
    externalCode?: string | null
    phone?: string
    address?: string | null
  } | null
  equipmentId?: string | null
  equipment?: {
    name?: string
    brand?: string | null
    model?: string | null
    serialNumber?: string | null
    externalCode?: string | null
    specifications?: unknown
  } | null
  reportedEquipment?: string | null
  serviceType?: TicketItem['serviceType']
  priority?: TicketItem['priority']
  status?: TicketItem['status']
  source?: TicketItem['source']
  reason?: TicketItem['reason']
  problemTypeId?: string | null
  problemType?: { id?: string; name?: string } | null
  serviceOrderNumber?: string | null
  conversation?: { id?: string } | null
  scheduledDate?: string | null
  aiDiagnostic?: string | null
  resolutionNotes?: string | null
  createdAt: string
}

const formatTicketCode = (id?: string) => {
  if (!id) return 'TCK-0000'

  return id.startsWith('TCK') ? id : `TCK-${id.slice(-4).toUpperCase()}`
}

/** ID numérico de la máquina en el ERP (los equipos cargados a mano en WhatsApp IA no tienen). Igual que el backend. */
export const resolveEquipmentErpId = (equipment: ApiTicket['equipment']): string => {
  const candidates = [equipment?.externalCode, (equipment?.specifications as { erpId?: unknown } | null)?.erpId]
  const match = candidates.map(value => String(value ?? '').trim()).find(value => /^[1-9]\d*$/.test(value))

  return match ?? ''
}

/** Equipo del ticket en una línea: el identificado (con su ID) o el que informó el cliente. */
export const describeTicketEquipment = (ticket: TicketItem): string => {
  if (ticket.equipmentId) return ticket.equipmentName

  return ticket.reportedEquipment ? `Informado: ${ticket.reportedEquipment}` : NO_EQUIPMENT_LABEL
}

/** Abre el chat del ticket en Chat Técnica; sin conversación, la bandeja. */
export const buildTicketChatHref = (conversationId?: string) =>
  conversationId ? `/chat/technical?chat=${encodeURIComponent(conversationId)}` : '/chat/technical'

/** ID del equipo: el "ID del Equipo" del ERP (machine.code), el mismo que se ve en Clientes y Equipos. */
export const resolveEquipmentInternalCode = (equipment: ApiTicket['equipment']): string => {
  const code = (equipment?.specifications as { internalCode?: unknown } | null)?.internalCode

  return typeof code === 'string' || typeof code === 'number' ? String(code).trim() : ''
}

const formatCreatedAt = (createdAt: string) =>
  new Date(createdAt).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

/** Convierte un ticket de la API al formato de la pantalla de Tickets. */
export const mapApiTicket = (t: ApiTicket): TicketItem => {
  const customerName = t.customer?.name || MISSING_VALUE
  const equipmentModel = `${t.equipment?.brand || ''} ${t.equipment?.model || ''}`.trim()

  return {
    id: formatTicketCode(t.id),
    rawId: t.id,
    title: t.title || 'Incidencia de Servicio',
    description: t.description || '',
    customerId: t.customerId,
    customerName,
    companyName: t.customer?.companyName || customerName,
    customerCode: t.customer?.externalCode || '',
    phone: t.customer?.phone || MISSING_VALUE,
    address: t.customer?.address || MISSING_VALUE,
    equipmentId: t.equipmentId || '',
    equipmentErpId: resolveEquipmentErpId(t.equipment),
    equipmentInternalCode: resolveEquipmentInternalCode(t.equipment),
    conversationId: t.conversation?.id || '',
    equipmentName: t.equipment?.name || NO_EQUIPMENT_LABEL,
    equipmentModel: equipmentModel || MISSING_VALUE,
    equipmentSn: t.equipment?.serialNumber || MISSING_VALUE,
    serviceType: t.serviceType || 'REMOTE_WHATSAPP',
    priority: t.priority || 'MEDIUM',
    status: t.status || 'OPEN',
    source: t.source || 'AI_WHATSAPP',
    reason: t.reason || 'OTHER',
    problemTypeId: t.problemTypeId || t.problemType?.id || '',
    problemTypeName: t.problemType?.name || '',
    serviceOrderNumber: t.serviceOrderNumber || '',
    scheduledDate: t.scheduledDate || '',
    aiDiagnostic: t.aiDiagnostic || t.description || 'Sin diagnóstico registrado.',
    time: formatCreatedAt(t.createdAt),
    resolutionNotes: t.resolutionNotes || '',
    isUnregistered: !t.customer?.externalCode,
    reportedEquipment: t.equipment ? undefined : t.reportedEquipment || undefined
  }
}

export const matchesRegistrationFilter = (ticket: TicketItem, filter: CustomerRegistrationFilter) => {
  if (filter === 'REGISTERED') return !ticket.isUnregistered
  if (filter === 'UNREGISTERED') return ticket.isUnregistered

  return true
}

export const matchesTicketSearch = (ticket: TicketItem, query: string) => {
  const q = query.toLowerCase().trim()
  if (!q) return true

  return [
    ticket.id,
    ticket.title,
    ticket.customerName,
    ticket.companyName,
    ticket.customerCode,
    ticket.phone,
    ticket.equipmentName,
    ticket.equipmentSn,
    ticket.reportedEquipment,
    ticket.serviceOrderNumber,
    ticket.problemTypeName,
    ticket.aiDiagnostic
  ].some(value => (value || '').toLowerCase().includes(q))
}
