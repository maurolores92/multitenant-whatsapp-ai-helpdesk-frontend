// ** React Imports
import { useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Configs & Types
import api from 'src/configs/api'
import { getErrorMessage } from 'src/configs/apiErrorMessage'
import { useRemoteData } from 'src/hooks/useRemoteData'
import { CollectionsSyncSettings, CollectionsSyncSnapshot, CompanySyncResult } from './types'

export const DEFAULT_SYNC_SETTINGS: CollectionsSyncSettings = { autoSyncEnabled: true, syncTime: '00:30' }

const EMPTY: CollectionsSyncSnapshot = { running: false, companies: [], settings: DEFAULT_SYNC_SETTINGS }

/** Cuándo corre sola la sincronización, para mostrar debajo del formulario. */
export const describeAutoSync = (settings: CollectionsSyncSettings) =>
  settings.autoSyncEnabled
    ? `Se sincroniza sola todos los días a las ${settings.syncTime} hs (hora argentina).`
    : 'La sincronización automática está desactivada: solo se actualiza con "Sincronizar ahora".'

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

  const saveSettings = async (settings: CollectionsSyncSettings) => {
    try {
      await api.patch(`/tenants/${tenantId}/collections-sync/settings`, settings)
      toast.success('Sincronización automática guardada')
      await reload()

      return true
    } catch (error) {
      toast.error(getErrorMessage(error, 'No se pudo guardar la sincronización automática'))

      return false
    }
  }

  const snapshot = data ?? EMPTY

  return {
    companies: snapshot.companies,
    settings: snapshot.settings ?? DEFAULT_SYNC_SETTINGS,
    running: snapshot.running || syncing,
    isLoading,
    syncing,
    syncNow,
    saveSettings
  }
}
