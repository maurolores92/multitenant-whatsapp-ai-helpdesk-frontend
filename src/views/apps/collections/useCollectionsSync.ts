// ** React Imports
import { useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs & Types
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import { useRemoteData } from 'src/hooks/useRemoteData'
import { CollectionsSyncSnapshot, CompanySyncResult } from './types'

const EMPTY: CollectionsSyncSnapshot = { running: false, companies: [] }

/** Resumen del resultado para el aviso: "HC: 120 clientes · BK: no se pudo sincronizar". */
export const describeSyncResults = (results: CompanySyncResult[]) =>
  results
    .map(result =>
      result.ok
        ? `${result.company}: ${result.accounts} ${result.accounts === 1 ? 'cliente' : 'clientes'} con deuda`
        : `${result.company}: no se pudo sincronizar`
    )
    .join(' · ')

/** Estado de la sincronización de estados de cuenta (HC y BK) de una empresa y la acción de sincronizar. */
export const useCollectionsSync = (tenantId: string) => {
  const [syncing, setSyncing] = useState(false)

  const { data, isLoading, reload } = useRemoteData(`collections-sync:${tenantId}`, async () => {
    try {
      const res = await api.get<CollectionsSyncSnapshot>(`/tenants/${tenantId}/collections-sync`)

      return res.data ?? EMPTY
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo cargar el estado de la sincronización'))

      return EMPTY
    }
  })

  const syncNow = async () => {
    setSyncing(true)
    try {
      const res = await api.post<{ results: CompanySyncResult[] }>(`/tenants/${tenantId}/collections-sync`)
      const results = res.data.results
      const message = describeSyncResults(results)
      if (results.every(result => result.ok)) toast.success(message)
      else toast.error(message)
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudieron sincronizar los estados de cuenta'))
    } finally {
      setSyncing(false)
      await reload()
    }
  }

  const snapshot = data ?? EMPTY

  return { companies: snapshot.companies, running: snapshot.running || syncing, isLoading, syncing, syncNow }
}
