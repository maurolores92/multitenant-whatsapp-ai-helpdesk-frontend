import { AbilityBuilder, Ability } from '@casl/ability'
import { PERMISSIONS } from './permissions'
import { resolveUserAreas } from './userAccess'

export type Subjects = string
export type Actions = 'manage' | 'create' | 'read' | 'update' | 'delete'

export type AppAbility = Ability<[Actions, Subjects]> | undefined

export const AppAbility = Ability as any
export type ACLObj = {
  action: Actions
  subject: string
}

const COMPANY_ROLES = ['ADMIN', 'OPERATOR']

const defineRulesFor = (role: string, subject: string, permissions?: string[], areas?: string[]) => {
  const { can, rules } = new AbilityBuilder(AppAbility)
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
  const hasChats = perms.includes(PERMISSIONS.ACCESS_TECHNICAL_SERVICE) || perms.includes(PERMISSIONS.READ_CHATS)

  // Chats de IA: cualquier módulo asignado (cada usuario ve solo las líneas de sus módulos)
  if (hasChats && userAreas.length > 0) can('manage', 'chat')

  // Clientes Contadores: solo usuarios con el módulo Contadores
  if (userAreas.includes('ACCOUNTING')) can('manage', 'accounting-clients')

  // Tickets e IA de Soporte Técnico pertenecen solo al módulo de Soporte Técnico
  if (userAreas.includes('TECHNICAL_SERVICE')) {
    const hasTickets = hasChats || perms.includes(PERMISSIONS.CREATE_TICKET) || perms.includes(PERMISSIONS.UPDATE_TICKET)

    if (hasTickets) can('manage', 'tickets')
    if (perms.includes(PERMISSIONS.MANAGE_TECHNICAL_AI)) can('manage', 'technical-ai')
  }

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
  return new AppAbility(defineRulesFor(role, subject, permissions, areas), {
    // @ts-ignore
    detectSubjectType: object => object!.type
  })
}

export const defaultACLObj: ACLObj = {
  action: 'read',
  subject: 'dashboard'
}

export default defineRulesFor
