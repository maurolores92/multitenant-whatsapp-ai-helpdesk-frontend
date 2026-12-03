// ** React Imports
import { useCallback, useEffect, useState } from 'react'

// ** Config
import api from 'src/configs/api'

/** Resumen de un dashboard de módulo (una sola consulta; el backend ya filtra por permisos). */
export const useDashboardSummary = <T>(url: string) => {
  const [data, setData] = useState<T | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      const res = await api.get<T>(url)
      setData(res.data)
    } catch (err: any) {
      setError(err?.response?.data?.message || 'No se pudo cargar el dashboard')
    } finally {
      setIsLoading(false)
    }
  }, [url])

  useEffect(() => {
    load()
  }, [load])

  return { data, isLoading, error, reload: load }
}
