// ** Next Import
import { useRouter } from 'next/router'

// ** Helpers
import { reportPeriodQuery, resolveReportMonth } from './reportMonth'

/**
 * Mes del informe, guardado en la url (?month=aaaa-mm) para poder compartirlo o recargar.
 * `withMonth(path)` arma el endpoint con ese mes; null hasta que el router está listo.
 */
export const useReportMonth = () => {
  const router = useRouter()
  const month = resolveReportMonth(router.query.month)

  const setMonth = (next: string) => {
    void router.replace({ pathname: router.pathname, query: { month: next } }, undefined, { shallow: true })
  }

  const withMonth = (path: string) => (router.isReady ? `${path}?${reportPeriodQuery(month)}` : null)

  return { month, setMonth, withMonth, isReady: router.isReady }
}
