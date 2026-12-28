import { describe, expect, it } from 'vitest'

import { buildCustomersQuery } from './customersQuery'
import { ALL_CONTRACT_TYPES, NO_CONTRACT } from './types'

const base = { page: 0, pageSize: 10, origin: 'erp' as const, search: '' }

describe('query del listado de Clientes y Equipos', () => {
  it('"Todos" no manda filtro de contrato (el servidor trae solo los que tienen equipos)', () => {
    expect(buildCustomersQuery({ ...base, contractType: ALL_CONTRACT_TYPES })).toBe('page=1&pageSize=10&origin=erp')
  })

  it('"Sin contrato" pide los clientes sin equipos', () => {
    const query = new URLSearchParams(buildCustomersQuery({ ...base, contractType: NO_CONTRACT }))

    expect(query.get('equipment')).toBe('without')
    expect(query.has('contractType')).toBe(false)
  })

  it('un tipo de contrato y la búsqueda viajan tal cual', () => {
    const query = new URLSearchParams(
      buildCustomersQuery({ ...base, page: 2, search: 'toyos', contractType: 'Alquilado 1' })
    )

    expect(query.get('page')).toBe('3')
    expect(query.get('search')).toBe('toyos')
    expect(query.get('contractType')).toBe('Alquilado 1')
  })
})
