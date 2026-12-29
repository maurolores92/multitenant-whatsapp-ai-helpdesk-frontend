// Roles y módulos (áreas) del sistema. Debe coincidir con backend/src/auth/area-access.helper.ts

export type AppArea = 'TECHNICAL_SERVICE' | 'ACCOUNTING' | 'COLLECTIONS'
export type AssignableRole = 'ADMIN' | 'OPERATOR'

type ChipColor = 'primary' | 'secondary' | 'success' | 'error' | 'warning' | 'info'

/** Módulos asignables a un operador. Cada módulo nuevo se agrega aquí. */
export const ASSIGNABLE_AREAS: { value: AppArea; label: string; description: string; color: ChipColor }[] = [
  {
    value: 'TECHNICAL_SERVICE',
    label: 'Soporte Técnico',
    description: 'Chats de la línea de soporte y tickets',
    color: 'warning'
  },
  {
    value: 'ACCOUNTING',
    label: 'Contadores',
    description: 'Chats de la línea de contadores',
    color: 'info'
  },
  {
    value: 'COLLECTIONS',
    label: 'Cobranzas',
    description: 'Chats de la línea de cobranzas y clientes con deuda',
    color: 'success'
  }
]

export const AREA_LABELS: Record<string, string> = Object.fromEntries(ASSIGNABLE_AREAS.map(a => [a.value, a.label]))

export const ASSIGNABLE_ROLES: { value: AssignableRole; label: string; description: string }[] = [
  { value: 'ADMIN', label: 'Administrador', description: 'Accede a todos los módulos y gestiona usuarios' },
  { value: 'OPERATOR', label: 'Operador', description: 'Trabaja solo en los módulos asignados' }
]

export const ROLE_META: Record<string, { label: string; color: ChipColor; icon: string }> = {
  SUPER_ADMIN: { label: 'Superadmin', color: 'error', icon: 'tabler:shield-lock' },
  ADMIN: { label: 'Administrador', color: 'primary', icon: 'tabler:shield-check' },
  OPERATOR: { label: 'Operador', color: 'info', icon: 'tabler:headset' }
}

export const getRoleMeta = (role?: string) => ROLE_META[role ?? ''] ?? ROLE_META.OPERATOR

export const hasFullAreaAccess = (role?: string) => role === 'SUPER_ADMIN' || role === 'ADMIN'

/** Áreas efectivas: administradores ven todo; el operador solo lo asignado. */
export const resolveUserAreas = (role?: string, areas?: string[]): string[] =>
  hasFullAreaAccess(role) ? ASSIGNABLE_AREAS.map(a => a.value) : areas ?? []

/** Chips de módulos para listados de usuarios. */
export const getUserModuleBadges = (role?: string, areas: string[] = []) => {
  if (hasFullAreaAccess(role)) {
    return [{ label: 'Todos los módulos', color: 'primary' as ChipColor }]
  }

  const badges = ASSIGNABLE_AREAS.filter(a => areas.includes(a.value)).map(a => ({ label: a.label, color: a.color }))

  return badges.length > 0 ? badges : [{ label: 'Sin módulos asignados', color: 'secondary' as ChipColor }]
}
