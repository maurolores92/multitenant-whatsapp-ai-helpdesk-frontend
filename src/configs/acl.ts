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
  const hasCollectionsModule = userAreas.includes('COLLECTIONS')

  // Módulos: cada usuario ve los suyos (y desde ahí, la IA de cada uno si tiene el permiso)
  if (userAreas.length > 0) can('read', 'companies')

  // Un dashboard por módulo asignado (cada sección interna depende de los permisos)
  if (hasTechnicalModule) can('read', 'technical-dashboard')
  if (hasAccountingModule) can('read', 'accounting-dashboard')
  if (hasCollectionsModule) can('read', 'collections-dashboard')
  if (hasTechnicalModule || hasAccountingModule || hasCollectionsModule) can('read', 'dashboards-menu')

  // Cada módulo habilita sus chats con su propio permiso (igual que el backend)
  const hasTechnicalChats = hasTechnicalModule && perms.includes(PERMISSIONS.READ_CHATS)
  const hasAccountingChats = hasAccountingModule && perms.includes(PERMISSIONS.ACCESS_ACCOUNTING_CHATS)
  const hasCollectionsChats = hasCollectionsModule && perms.includes(PERMISSIONS.ACCESS_COLLECTIONS_CHATS)

  // Un chat por módulo (Chat Técnica y Chat Contadores); 'chat' es el acceso general que redirige al que corresponda
  if (hasTechnicalChats) can('manage', 'technical-chat')
  if (hasAccountingChats) can('manage', 'accounting-chat')
  if (hasCollectionsChats) can('manage', 'collections-chat')
  if (hasTechnicalChats || hasAccountingChats || hasCollectionsChats) {
    can('manage', 'chat')
    can('read', 'chats-menu')
  }

  // Contadores: clientes, WhatsApp y envíos programados (no usa IA), cada uno con su permiso
  if (hasAccountingModule) {
    if (perms.includes(PERMISSIONS.MANAGE_ACCOUNTING_CLIENTS)) can('manage', 'accounting-clients')
    if (perms.includes(PERMISSIONS.MANAGE_ACCOUNTING_WHATSAPP)) can('manage', 'accounting-whatsapp')
    if (perms.includes(PERMISSIONS.MANAGE_ACCOUNTING_OUTREACH)) can('manage', 'accounting-outreach')
  }

  // Cobranzas: clientes con deuda, agenda de cobros, WhatsApp, IA y sincronización de estados de cuenta, cada uno con su permiso
  if (hasCollectionsModule) {
    if (perms.includes(PERMISSIONS.VIEW_COLLECTIONS_DEBTORS)) can('read', 'collections-debtors')
    if (perms.includes(PERMISSIONS.MANAGE_COLLECTION_VISITS)) {
      // La agenda de cobros va en la sección Tickets del menú, junto a Insumos
      can('manage', 'collection-visits')
      can('read', 'tickets-menu')
    }
    if (perms.includes(PERMISSIONS.MANAGE_COLLECTIONS_WHATSAPP)) can('manage', 'collections-whatsapp')
    if (perms.includes(PERMISSIONS.MANAGE_COLLECTIONS_AI)) can('manage', 'collections-ai')
    if (perms.includes(PERMISSIONS.MANAGE_COLLECTIONS_SYNC)) can('manage', 'collections-sync')
  }

  // Soporte Técnico: tickets de soporte, tickets de insumos, IA, WhatsApp, ERP y Clientes VIP
  if (hasTechnicalModule) {
    const hasTickets =
      hasTechnicalChats || perms.includes(PERMISSIONS.CREATE_TICKET) || perms.includes(PERMISSIONS.UPDATE_TICKET)
    const hasSuppliesTickets = perms.includes(PERMISSIONS.MANAGE_SUPPLIES_TICKETS)
    const hasErpCustomers = perms.includes(PERMISSIONS.VIEW_EQUIPMENT)

    if (hasTickets || hasSuppliesTickets) can('read', 'tickets-menu')
    if (hasTickets) can('manage', 'tickets')
    if (perms.includes(PERMISSIONS.UPDATE_TICKET)) {
      can('update', 'ticket-category')
      can('update', 'ticket-cancel')

      // Crear la orden de servicio del ticket directamente en el ERP
      if (perms.includes(PERMISSIONS.CREATE_ERP_SERVICE_ORDER)) can('create', 'erp-service-order')
    }
    if (hasSuppliesTickets) can('manage', 'supplies-tickets')
    if (hasErpCustomers) can('read', 'erp-customers')

    // Excepciones de cobertura de un equipo (servicio técnico, repuestos, tóner) en Clientes y Equipos
    if (hasErpCustomers && perms.includes(PERMISSIONS.MANAGE_EQUIPMENT_COVERAGE)) can('update', 'equipment-coverage')
    if (perms.includes(PERMISSIONS.MANAGE_TECHNICAL_AI)) can('manage', 'technical-ai')
    if (perms.includes(PERMISSIONS.MANAGE_TECHNICAL_WHATSAPP)) can('manage', 'technical-whatsapp')
    if (perms.includes(PERMISSIONS.MANAGE_ERP_SYNC)) can('manage', 'erp-sync')
    if (perms.includes(PERMISSIONS.MANAGE_VIP_CONTACTS)) can('manage', 'vip-contacts')
  }

  // Título Clientes del menú: reúne las pantallas de clientes de los tres módulos
  const hasCustomers =
    (hasTechnicalModule && perms.includes(PERMISSIONS.VIEW_EQUIPMENT)) ||
    (hasAccountingModule && perms.includes(PERMISSIONS.MANAGE_ACCOUNTING_CLIENTS)) ||
    (hasCollectionsModule && perms.includes(PERMISSIONS.VIEW_COLLECTIONS_DEBTORS))
  if (hasCustomers) can('read', 'customers-menu')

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
