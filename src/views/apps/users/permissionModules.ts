import {
  ACCOUNTING_BUNDLE,
  COLLECTIONS_BUNDLE,
  PERMISSIONS,
  TECHNICAL_CHAT_PERMISSIONS,
  TECHNICAL_SERVICE_BUNDLE,
  TECHNICAL_TICKET_PERMISSIONS
} from 'src/configs/permissions'
import { AppArea } from 'src/configs/userAccess'

type ChipColor = 'primary' | 'secondary' | 'success' | 'error' | 'warning' | 'info'

export interface PermissionModuleItem {
  label: string
  codes: string[]
}

export interface PermissionModule {
  key: string

  /** Módulo que se le asigna al operador al habilitar cualquier permiso de esta tarjeta */
  area: AppArea
  title: string
  description: string
  color: ChipColor
  bundle: string[]

  /** Permisos que se agregan junto con cualquier ítem del módulo (acceso base) */
  baseCodes: string[]
  items: PermissionModuleItem[]
}

/** Permisos agrupados por módulo, como se muestran al crear o editar un usuario. Cada módulo nuevo se agrega aquí. */
export const PERMISSION_MODULES: PermissionModule[] = [
  {
    key: 'technical',
    area: 'TECHNICAL_SERVICE',
    title: 'Soporte Técnico',
    description: 'Chat Técnica, Tickets de Soporte, Insumos, ERP, Clientes VIP, WhatsApp y Agentes IA',
    color: 'warning',
    bundle: TECHNICAL_SERVICE_BUNDLE,
    baseCodes: [PERMISSIONS.ACCESS_TECHNICAL_SERVICE],
    items: [
      { label: 'Chat Técnica', codes: TECHNICAL_CHAT_PERMISSIONS },
      { label: 'Tickets y Equipos', codes: TECHNICAL_TICKET_PERMISSIONS },
      { label: 'Tickets de Insumos', codes: [PERMISSIONS.MANAGE_SUPPLIES_TICKETS] },
      { label: 'Sincronización con ERP', codes: [PERMISSIONS.MANAGE_ERP_SYNC] },
      { label: 'Editar cobertura de equipos', codes: [PERMISSIONS.MANAGE_EQUIPMENT_COVERAGE] },
      { label: 'Generar órdenes en el ERP', codes: [PERMISSIONS.CREATE_ERP_SERVICE_ORDER] },
      { label: 'Clientes VIP', codes: [PERMISSIONS.MANAGE_VIP_CONTACTS] },
      { label: 'Configurar WhatsApp', codes: [PERMISSIONS.MANAGE_TECHNICAL_WHATSAPP] },
      { label: 'Agentes IA', codes: [PERMISSIONS.MANAGE_TECHNICAL_AI] }
    ]
  },
  {
    key: 'accounting',
    area: 'ACCOUNTING',
    title: 'Contadores',
    description: 'Chat Contadores, Clientes Contadores, WhatsApp y Envíos Programados',
    color: 'info',
    bundle: ACCOUNTING_BUNDLE,
    baseCodes: [],
    items: [
      { label: 'Chat Contadores', codes: [PERMISSIONS.ACCESS_ACCOUNTING_CHATS] },
      { label: 'Clientes Contadores', codes: [PERMISSIONS.MANAGE_ACCOUNTING_CLIENTS] },
      { label: 'Configurar WhatsApp', codes: [PERMISSIONS.MANAGE_ACCOUNTING_WHATSAPP] },
      { label: 'Envíos Programados', codes: [PERMISSIONS.MANAGE_ACCOUNTING_OUTREACH] }
    ]
  },
  {
    key: 'collections',
    area: 'COLLECTIONS',
    title: 'Cobranzas',
    description: 'Chat Cobranzas, Clientes con deuda, WhatsApp, Agente IA y estados de cuenta',
    color: 'success',
    bundle: COLLECTIONS_BUNDLE,
    baseCodes: [],
    items: [
      { label: 'Chat Cobranzas', codes: [PERMISSIONS.ACCESS_COLLECTIONS_CHATS] },
      { label: 'Clientes con deuda', codes: [PERMISSIONS.VIEW_COLLECTIONS_DEBTORS] },
      { label: 'Agenda de cobros', codes: [PERMISSIONS.MANAGE_COLLECTION_VISITS] },
      { label: 'Configurar WhatsApp', codes: [PERMISSIONS.MANAGE_COLLECTIONS_WHATSAPP] },
      { label: 'Agente IA', codes: [PERMISSIONS.MANAGE_COLLECTIONS_AI] },
      { label: 'Sincronizar estados de cuenta', codes: [PERMISSIONS.MANAGE_COLLECTIONS_SYNC] }
    ]
  }
]

/** Agrega o quita un grupo de permisos sin duplicados. */
export const togglePermissionGroup = (current: string[], codes: string[], enable: boolean): string[] => {
  const set = new Set(current)
  codes.forEach(code => (enable ? set.add(code) : set.delete(code)))

  return Array.from(set)
}

/** Módulos de un operador: los que tienen al menos un permiso habilitado (interruptor encendido). */
export const deriveAreasFromPermissions = (permissions: string[]): AppArea[] =>
  PERMISSION_MODULES.filter(module => module.bundle.some(code => permissions.includes(code))).map(module => module.area)

/** Deja solo los permisos de los módulos asignados (los permisos de administración no se tocan). */
export const scopePermissionsToAreas = (permissions: string[], areas: string[]): string[] => {
  const outOfScope = new Set(
    PERMISSION_MODULES.filter(module => !areas.includes(module.area)).flatMap(module => module.bundle)
  )

  return permissions.filter(code => !outOfScope.has(code))
}
