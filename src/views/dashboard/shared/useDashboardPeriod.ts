// ** React Imports
import { useState } from 'react'

// ** Helpers
import { DashboardPeriod, DEFAULT_PERIOD, isPeriodReady, periodQuery } from './period'

/**
 * Período elegido en un dashboard. `withPeriod(path)` arma la url del endpoint con ese período
 * (null mientras el rango personalizado esté incompleto, para no consultar).
 */
export const useDashboardPeriod = () => {
  const [period, setPeriod] = useState<DashboardPeriod>(DEFAULT_PERIOD)
  const query = isPeriodReady(period) ? periodQuery(period) : null
  const withPeriod = (path: string) => (query ? `${path}?${query}` : null)

  return { period, setPeriod, withPeriod }
}
