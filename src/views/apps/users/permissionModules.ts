import {
  ACCOUNTING_BUNDLE,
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

/** Permisos agrupados por módulo, como se muestran al editar un usuario. Cada módulo nuevo se agrega aquí. */
export const PERMISSION_MODULES: PermissionModule[] = [
  {
    key: 'technical',
    area: 'TECHNICAL_SERVICE',
    title: 'Servicio Técnico',
    description: 'Chats de IA, Tickets/Equipos y Agente IA de Servicio Técnico',
    color: 'warning',
    bundle: TECHNICAL_SERVICE_BUNDLE,
    baseCodes: [PERMISSIONS.ACCESS_TECHNICAL_SERVICE],
    items: [
      { label: 'Chats de IA (/chat)', codes: TECHNICAL_CHAT_PERMISSIONS },
      { label: 'Tickets y Equipos (/tickets)', codes: TECHNICAL_TICKET_PERMISSIONS },
      { label: 'Configurar y Entrenar IA Técnica (/technical-ai)', codes: [PERMISSIONS.MANAGE_TECHNICAL_AI] }
    ]
  },
  {
    key: 'accounting',
    area: 'ACCOUNTING',
    title: 'Contadores',
    description: 'Chats, Clientes Contadores y Agente IA de Contadores',
    color: 'info',
    bundle: ACCOUNTING_BUNDLE,
    baseCodes: [],
    items: [
      { label: 'Chats de Contadores (/chat)', codes: [PERMISSIONS.ACCESS_ACCOUNTING_CHATS] },
      { label: 'Clientes Contadores (/accounting-clients)', codes: [PERMISSIONS.MANAGE_ACCOUNTING_CLIENTS] },
      { label: 'Configurar y Entrenar IA Contadores (/accounting-ai)', codes: [PERMISSIONS.MANAGE_ACCOUNTING_AI] }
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
