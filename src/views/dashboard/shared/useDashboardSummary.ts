// ** Config
import api from 'src/configs/api'

// ** Hooks
import { useRemoteData } from 'src/hooks/useRemoteData'

const getDashboardError = (error: unknown) =>
  (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'No se pudo cargar el dashboard'

/** Resumen de un dashboard de módulo (una sola consulta; el backend ya filtra por permisos). */
export const useDashboardSummary = <T>(url: string) => {
  const { data, error, isLoading, reload } = useRemoteData(url, async () => (await api.get<T>(url)).data)

  return { data: data ?? null, isLoading, error: error ? getDashboardError(error) : '', reload }
}
