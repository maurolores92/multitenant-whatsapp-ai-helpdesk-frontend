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
})
