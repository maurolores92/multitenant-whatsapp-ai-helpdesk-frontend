import { describe, expect, it } from 'vitest'
import { ACCOUNTING_BUNDLE, PERMISSIONS } from 'src/configs/permissions'
import { togglePermissionGroup } from './permissionModules'
import {
  buildAccessPayload,
  defaultPermissionsFor,
  hasAnyModuleEnabled,
  normalizeAssignableRole,
  toEditablePermissions
} from './userAccessForm'

describe('permisos del formulario de usuarios', () => {
  it('un operador nuevo empieza solo con Soporte Técnico y sin configuración avanzada', () => {
    const permissions = defaultPermissionsFor('OPERATOR')

    expect(permissions).toContain(PERMISSIONS.READ_CHATS)
    expect(permissions).not.toContain(PERMISSIONS.MANAGE_TECHNICAL_AI)
    expect(permissions.some(code => (ACCOUNTING_BUNDLE as string[]).includes(code))).toBe(false)
  })

  it('deduce los módulos del operador a partir de sus permisos', () => {
    const permissions = [PERMISSIONS.READ_CHATS, PERMISSIONS.ACCESS_ACCOUNTING_CHATS]

    expect(buildAccessPayload('OPERATOR', permissions).areas).toEqual(['TECHNICAL_SERVICE', 'ACCOUNTING'])
    expect(buildAccessPayload('ADMIN', permissions).areas).toEqual([])
  })

  it('exige al menos un módulo para el operador, pero no para el administrador', () => {
    expect(hasAnyModuleEnabled('OPERATOR', [PERMISSIONS.VIEW_AUDIT_LOGS])).toBe(false)
    expect(hasAnyModuleEnabled('ADMIN', [])).toBe(true)
  })

  it('al editar, quita los permisos de los módulos no asignados', () => {
    const permissions = [PERMISSIONS.READ_CHATS, PERMISSIONS.MANAGE_ACCOUNTING_CLIENTS, PERMISSIONS.VIEW_AUDIT_LOGS]

    expect(toEditablePermissions('OPERATOR', permissions, ['TECHNICAL_SERVICE'])).toEqual([
      PERMISSIONS.READ_CHATS,
      PERMISSIONS.VIEW_AUDIT_LOGS
    ])
    expect(toEditablePermissions('ADMIN', permissions)).toEqual(permissions)
  })

  it('trata los roles anteriores como operador', () => {
    expect(normalizeAssignableRole('TECHNICIAN')).toBe('OPERATOR')
  })

  it('agrega y quita grupos de permisos sin duplicarlos', () => {
    expect(togglePermissionGroup(['A'], ['A', 'B'], true)).toEqual(['A', 'B'])
    expect(togglePermissionGroup(['A', 'B', 'C'], ['A', 'B'], false)).toEqual(['C'])
  })
})
