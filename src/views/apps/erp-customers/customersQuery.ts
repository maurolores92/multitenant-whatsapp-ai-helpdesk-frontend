// ** Types
import { ALL_CONTRACT_TYPES, CustomerOrigin, NO_CONTRACT } from './types'

/** page: página de la grilla, empieza en 0. */
interface CustomersQueryParams {
  page: number
  pageSize: number
  origin: CustomerOrigin
  search: string
  contractType: string
}

/**
 * Query del listado de Clientes y Equipos. "Todos" trae los clientes del ERP con equipos; "Sin contrato"
 * trae solo los que ya no tienen ninguno; un tipo de contrato trae los que tienen un equipo de ese tipo.
 */
export const buildCustomersQuery = ({ page, pageSize, origin, search, contractType }: CustomersQueryParams) => {
  const params = new URLSearchParams({ page: String(page + 1), pageSize: String(pageSize), origin })
  if (search) params.set('search', search)
  if (contractType === NO_CONTRACT) params.set('equipment', 'without')
  else if (contractType !== ALL_CONTRACT_TYPES) params.set('contractType', contractType)

  return params.toString()
}
