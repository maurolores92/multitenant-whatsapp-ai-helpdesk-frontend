import { ROLE_DEFAULT_PERMISSIONS } from 'src/configs/permissions'
import { AssignableRole } from 'src/configs/userAccess'
import { deriveAreasFromPermissions, scopePermissionsToAreas } from './permissionModules'

/** Un operador nuevo arranca con Soporte Técnico habilitado; el administrador, con todo. */
export const defaultPermissionsFor = (role: AssignableRole): string[] =>
  role === 'ADMIN'
    ? [...ROLE_DEFAULT_PERMISSIONS.ADMIN]
    : scopePermissionsToAreas([...ROLE_DEFAULT_PERMISSIONS.OPERATOR], ['TECHNICAL_SERVICE'])

/** Roles anteriores (TECHNICIAN, AGENT) se editan como Operador. */
export const normalizeAssignableRole = (role?: string): AssignableRole => (role === 'ADMIN' ? 'ADMIN' : 'OPERATOR')

/** Permisos a mostrar al editar: los de un operador se limitan a sus módulos asignados. */
export const toEditablePermissions = (role: string | undefined, permissions: string[] = [], areas: string[] = []) =>
  normalizeAssignableRole(role) === 'ADMIN' ? permissions : scopePermissionsToAreas(permissions, areas)

/** Un operador necesita al menos un módulo habilitado en sus permisos. */
export const hasAnyModuleEnabled = (role: AssignableRole, permissions: string[]) =>
  role === 'ADMIN' || deriveAreasFromPermissions(permissions).length > 0

/** Rol, módulos y permisos a enviar: los módulos salen de los interruptores de cada módulo. */
export const buildAccessPayload = (role: AssignableRole, permissions: string[]) => ({
  role,
  areas: role === 'ADMIN' ? [] : deriveAreasFromPermissions(permissions),
  permissions
})

export const MISSING_MODULE_MESSAGE = 'Habilitá al menos un módulo en los permisos del operador'
