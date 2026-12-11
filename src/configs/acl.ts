import { AbilityBuilder, createMongoAbility, MongoAbility } from '@casl/ability'
import { PERMISSIONS } from './permissions'
import { resolveUserAreas } from './userAccess'

export type Subjects = string
export type Actions = 'manage' | 'create' | 'read' | 'update' | 'delete'

type AppMongoAbility = MongoAbility<[Actions, Subjects]>

export type AppAbility = AppMongoAbility | undefined

export type ACLObj = {
  action: Actions
  subject: string
}

const COMPANY_ROLES = ['ADMIN', 'OPERATOR']

const defineRulesFor = (role: string, subject: string, permissions?: string[], areas?: string[]) => {
  const { can, rules } = new AbilityBuilder<AppMongoAbility>(createMongoAbility)
  const perms = Array.isArray(permissions) ? permissions : []

  if (role === 'SUPER_ADMIN') {
    can('manage', 'all')

    return rules
  }

  if (!COMPANY_ROLES.includes(role)) {
    can(['read', 'create', 'update', 'delete'], subject)

    return rules
  }

  can(role === 'ADMIN' ? 'manage' : 'read', 'dashboard')
  can('read', 'acl-page')

  const userAreas = resolveUserAreas(role, areas)
  const hasTechnicalModule = userAreas.includes('TECHNICAL_SERVICE')
  const hasAccountingModule = userAreas.includes('ACCOUNTING')

  // Módulos: cada usuario ve los suyos (y desde ahí, la IA de cada uno si tiene el permiso)
  if (userAreas.length > 0) can('read', 'companies')

  // Un dashboard por módulo asignado (cada sección interna depende de los permisos)
  if (hasTechnicalModule) can('read', 'technical-dashboard')
  if (hasAccountingModule) can('read', 'accounting-dashboard')

  // Cada módulo habilita sus chats con su propio permiso (igual que el backend)
  const hasTechnicalChats = hasTechnicalModule && perms.includes(PERMISSIONS.READ_CHATS)
  const hasAccountingChats = hasAccountingModule && perms.includes(PERMISSIONS.ACCESS_ACCOUNTING_CHATS)
  if (hasTechnicalChats || hasAccountingChats) can('manage', 'chat')

  // Contadores: listado de clientes e IA, cada uno con su permiso
  if (hasAccountingModule && perms.includes(PERMISSIONS.MANAGE_ACCOUNTING_CLIENTS)) can('manage', 'accounting-clients')
  if (hasAccountingModule && perms.includes(PERMISSIONS.MANAGE_ACCOUNTING_AI)) can('manage', 'accounting-ai')

  // Tickets e IA de Soporte Técnico pertenecen solo al módulo de Soporte Técnico
  if (hasTechnicalModule) {
    const hasTickets =
      hasTechnicalChats || perms.includes(PERMISSIONS.CREATE_TICKET) || perms.includes(PERMISSIONS.UPDATE_TICKET)

    if (hasTickets) can('manage', 'tickets')
    if (perms.includes(PERMISSIONS.MANAGE_TECHNICAL_AI)) can('manage', 'technical-ai')
  }

  // Configurar la línea de WhatsApp de sus módulos (el backend valida que el módulo sea suyo)
  if (userAreas.length > 0 && perms.includes(PERMISSIONS.MANAGE_WHATSAPP_CONFIG)) can('manage', 'module-whatsapp')

  if (role === 'ADMIN' || perms.includes(PERMISSIONS.MANAGE_USERS_ROLES)) {
    can('manage', 'users')
  }

  return rules
}

export const buildAbilityFor = (
  role: string,
  subject: string,
  permissions?: string[],
  areas?: string[]
): AppAbility => {
  return createMongoAbility<AppMongoAbility>(defineRulesFor(role, subject, permissions, areas), {
    // @ts-ignore
    detectSubjectType: object => object!.type
  })
}

export const defaultACLObj: ACLObj = {
  action: 'read',
  subject: 'dashboard'
}

export default defineRulesFor
