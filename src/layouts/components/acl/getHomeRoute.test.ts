import { describe, expect, it } from 'vitest'

import getHomeRoute from './getHomeRoute'

describe('getHomeRoute', () => {
  it('lleva al superadmin y al administrador al dashboard de Soporte Técnico', () => {
    expect(getHomeRoute('SUPER_ADMIN')).toBe('/dashboard/technical-service')
    expect(getHomeRoute('ADMIN')).toBe('/dashboard/technical-service')
  })

  it('con ambos módulos prioriza Soporte Técnico', () => {
    expect(getHomeRoute('OPERATOR', ['ACCOUNTING', 'TECHNICAL_SERVICE'])).toBe('/dashboard/technical-service')
  })

  it('con un solo módulo va a su dashboard', () => {
    expect(getHomeRoute('OPERATOR', ['TECHNICAL_SERVICE'])).toBe('/dashboard/technical-service')
    expect(getHomeRoute('OPERATOR', ['ACCOUNTING'])).toBe('/dashboard/accounting')
    expect(getHomeRoute('OPERATOR', ['COLLECTIONS'])).toBe('/dashboard/collections')
  })

  it('sin módulos va a /dashboard', () => {
    expect(getHomeRoute('OPERATOR', [])).toBe('/dashboard')
    expect(getHomeRoute('OPERATOR')).toBe('/dashboard')
  })
})
