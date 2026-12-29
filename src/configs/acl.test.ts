import { describe, expect, it } from 'vitest'
import { buildAbilityFor } from './acl'
import { PERMISSIONS, ROLE_DEFAULT_PERMISSIONS } from './permissions'

const abilityFor = (role: string, permissions: string[] = [], areas: string[] = []) =>
  buildAbilityFor(role, 'acl-page', permissions, areas)!

describe('buildAbilityFor', () => {
  it('le da acceso total al superadministrador', () => {
    expect(abilityFor('SUPER_ADMIN').can('delete', 'users')).toBe(true)
  })

  it('le da todos los módulos y los usuarios al administrador', () => {
    const ability = abilityFor('ADMIN', ROLE_DEFAULT_PERMISSIONS.ADMIN)

    expect(ability.can('manage', 'users')).toBe(true)
    expect(ability.can('manage', 'technical-ai')).toBe(true)
    expect(ability.can('manage', 'accounting-clients')).toBe(true)
  })

  it('limita al operador a su módulo aunque tenga permisos de otro', () => {
    const ability = abilityFor(
      'OPERATOR',
      [PERMISSIONS.READ_CHATS, PERMISSIONS.MANAGE_ACCOUNTING_CLIENTS],
      ['TECHNICAL_SERVICE']
    )

    expect(ability.can('manage', 'chat')).toBe(true)
    expect(ability.can('manage', 'technical-chat')).toBe(true)
    expect(ability.can('read', 'accounting-chat')).toBe(false)
    expect(ability.can('read', 'technical-dashboard')).toBe(true)
    expect(ability.can('read', 'accounting-dashboard')).toBe(false)
    expect(ability.can('read', 'accounting-clients')).toBe(false)
    expect(ability.can('read', 'users')).toBe(false)
  })

  it('no muestra módulos ni chats a un operador sin áreas asignadas', () => {
    const ability = abilityFor('OPERATOR', ROLE_DEFAULT_PERMISSIONS.OPERATOR)

    expect(ability.can('read', 'companies')).toBe(false)
    expect(ability.can('read', 'chat')).toBe(false)
  })

  it('separa Chat Técnica y Chat Contadores según el permiso de cada módulo', () => {
    const both = ['TECHNICAL_SERVICE', 'ACCOUNTING']
    const accountingOnly = abilityFor('OPERATOR', [PERMISSIONS.ACCESS_ACCOUNTING_CHATS], both)
    const technicalOnly = abilityFor('OPERATOR', [PERMISSIONS.READ_CHATS], both)

    expect(accountingOnly.can('read', 'accounting-chat')).toBe(true)
    expect(accountingOnly.can('read', 'technical-chat')).toBe(false)
    expect(technicalOnly.can('read', 'technical-chat')).toBe(true)
    expect(technicalOnly.can('read', 'accounting-chat')).toBe(false)
  })

  it('solo permite mover tickets a Insumos a quien puede editarlos', () => {
    const reader = abilityFor('OPERATOR', ['READ_CHATS'], ['TECHNICAL_SERVICE'])
    const editor = abilityFor('OPERATOR', ['READ_CHATS', 'UPDATE_TICKET'], ['TECHNICAL_SERVICE'])

    expect(reader.can('update', 'ticket-category')).toBe(false)
    expect(editor.can('update', 'ticket-category')).toBe(true)
  })

  it('solo permite eliminar (cancelar) tickets a quien puede editarlos', () => {
    const reader = abilityFor('OPERATOR', ['READ_CHATS'], ['TECHNICAL_SERVICE'])
    const editor = abilityFor('OPERATOR', ['READ_CHATS', 'UPDATE_TICKET'], ['TECHNICAL_SERVICE'])

    expect(reader.can('update', 'ticket-cancel')).toBe(false)
    expect(editor.can('update', 'ticket-cancel')).toBe(true)
  })

  it('solo permite generar órdenes en el ERP con su permiso (y pudiendo editar tickets)', () => {
    const editor = abilityFor('OPERATOR', ['READ_CHATS', 'UPDATE_TICKET'], ['TECHNICAL_SERVICE'])
    const withoutUpdate = abilityFor('OPERATOR', ['READ_CHATS', 'CREATE_ERP_SERVICE_ORDER'], ['TECHNICAL_SERVICE'])
    const generator = abilityFor(
      'OPERATOR',
      ['READ_CHATS', 'UPDATE_TICKET', 'CREATE_ERP_SERVICE_ORDER'],
      ['TECHNICAL_SERVICE']
    )

    expect(editor.can('create', 'erp-service-order')).toBe(false)
    expect(withoutUpdate.can('create', 'erp-service-order')).toBe(false)
    expect(generator.can('create', 'erp-service-order')).toBe(true)
  })

  it('solo permite editar la cobertura de un equipo con su permiso', () => {
    const viewer = abilityFor('OPERATOR', ['VIEW_EQUIPMENT'], ['TECHNICAL_SERVICE'])
    const editor = abilityFor('OPERATOR', ['VIEW_EQUIPMENT', 'MANAGE_EQUIPMENT_COVERAGE'], ['TECHNICAL_SERVICE'])

    expect(viewer.can('read', 'erp-customers')).toBe(true)
    expect(viewer.can('update', 'equipment-coverage')).toBe(false)
    expect(editor.can('update', 'equipment-coverage')).toBe(true)
  })

  it('muestra los títulos Dashboards y Chats del menú solo a quien tiene algo debajo', () => {
    const technician = abilityFor('OPERATOR', ['READ_CHATS'], ['TECHNICAL_SERVICE'])
    const withoutChats = abilityFor('OPERATOR', ['VIEW_EQUIPMENT'], ['TECHNICAL_SERVICE'])

    expect(technician.can('read', 'dashboards-menu')).toBe(true)
    expect(technician.can('read', 'chats-menu')).toBe(true)
    expect(withoutChats.can('read', 'chats-menu')).toBe(false)
  })

  it('muestra los títulos Tickets y Clientes del menú solo a quien tiene algo debajo', () => {
    const onlyEquipment = abilityFor('OPERATOR', ['VIEW_EQUIPMENT'], ['TECHNICAL_SERVICE'])
    const onlySupplies = abilityFor('OPERATOR', ['MANAGE_SUPPLIES_TICKETS'], ['TECHNICAL_SERVICE'])
    const accounting = abilityFor('OPERATOR', ['MANAGE_ACCOUNTING_CLIENTS'], ['ACCOUNTING'])
    const collections = abilityFor('OPERATOR', ['VIEW_COLLECTIONS_DEBTORS'], ['COLLECTIONS'])
    const otherModule = abilityFor('OPERATOR', ['VIEW_EQUIPMENT'], ['ACCOUNTING'])

    expect(onlyEquipment.can('read', 'customers-menu')).toBe(true)
    expect(onlyEquipment.can('read', 'tickets-menu')).toBe(false)
    expect(onlySupplies.can('read', 'tickets-menu')).toBe(true)
    expect(onlySupplies.can('read', 'customers-menu')).toBe(false)
    expect(accounting.can('read', 'customers-menu')).toBe(true)
    expect(collections.can('read', 'customers-menu')).toBe(true)
    expect(otherModule.can('read', 'customers-menu')).toBe(false)
  })

  it('abre Cobranzas solo con el módulo asignado y cada pantalla con su permiso', () => {
    const operator = abilityFor('OPERATOR', ROLE_DEFAULT_PERMISSIONS.OPERATOR, ['COLLECTIONS'])

    expect(operator.can('read', 'collections-dashboard')).toBe(true)
    expect(operator.can('read', 'dashboards-menu')).toBe(true)
    expect(operator.can('manage', 'collections-chat')).toBe(true)
    expect(operator.can('read', 'collections-debtors')).toBe(true)
    expect(operator.can('manage', 'collection-visits')).toBe(true)
    expect(operator.can('read', 'tickets-menu')).toBe(true)
    expect(operator.can('manage', 'supplies-tickets')).toBe(false)
    expect(operator.can('manage', 'collections-whatsapp')).toBe(false)
    expect(operator.can('manage', 'collections-ai')).toBe(false)
    expect(operator.can('manage', 'collections-sync')).toBe(false)
    expect(operator.can('read', 'technical-chat')).toBe(false)

    const configurator = abilityFor(
      'OPERATOR',
      [PERMISSIONS.MANAGE_COLLECTIONS_WHATSAPP, PERMISSIONS.MANAGE_COLLECTIONS_AI, PERMISSIONS.MANAGE_COLLECTIONS_SYNC],
      ['COLLECTIONS']
    )
    expect(configurator.can('manage', 'collections-whatsapp')).toBe(true)
    expect(configurator.can('manage', 'collections-ai')).toBe(true)
    expect(configurator.can('manage', 'collections-sync')).toBe(true)

    const withoutModule = abilityFor('OPERATOR', ROLE_DEFAULT_PERMISSIONS.OPERATOR, ['TECHNICAL_SERVICE'])
    expect(withoutModule.can('read', 'collections-dashboard')).toBe(false)
    expect(withoutModule.can('manage', 'collections-chat')).toBe(false)
    expect(withoutModule.can('read', 'collections-debtors')).toBe(false)
    expect(withoutModule.can('manage', 'collection-visits')).toBe(false)
  })
})
