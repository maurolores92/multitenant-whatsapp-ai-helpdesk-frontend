import { resolveUserAreas } from 'src/configs/userAccess'

/**
 * Inicio después del login: el dashboard del módulo habilitado.
 * Con ambos módulos va a Soporte Técnico; sin módulos, a /dashboard (avisa que no tiene ninguno).
 */
const getHomeRoute = (role: string, areas?: string[]) => {
  const userAreas = resolveUserAreas(role, areas)

  if (userAreas.includes('TECHNICAL_SERVICE')) return '/dashboard/technical-service'
  if (userAreas.includes('ACCOUNTING')) return '/dashboard/accounting'
  if (userAreas.includes('COLLECTIONS')) return '/dashboard/collections'

  return '/dashboard'
}

export default getHomeRoute
