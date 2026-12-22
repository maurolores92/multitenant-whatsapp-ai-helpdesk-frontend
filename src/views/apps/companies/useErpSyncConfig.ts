// ** React Imports
import { useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** API & Hooks
import api from 'src/configs/api'
import { useRemoteData } from 'src/hooks/useRemoteData'

/** Lo único editable desde la pantalla: la conexión (URL y clave) vive en variables de entorno del servidor. */
export interface ErpSyncForm {
  autoSyncMonthly: boolean
  isActive: boolean
}

/** Estado de la conexión leído de ERP_BASE_URL y ERP_SYNC_API_KEY (la clave nunca viaja al navegador). */
export interface ErpConnectionStatus {
  baseUrl: string
  hasApiKey: boolean
  missing: string[]
}

export interface ErpProblemPreview {
  id: string
  externalCode?: string | null
  name: string
  defaultReason: string
}

interface ErpSyncStats {
  customersCount: number
  equipmentsCount: number
  problemsCount: number
  snapshotsCount: number
}

interface ErpSyncSnapshot {
  config: Record<string, any> | null
  connection: ErpConnectionStatus
  stats: ErpSyncStats
  problems: ErpProblemPreview[]
}

const DEFAULT_FORM: ErpSyncForm = { autoSyncMonthly: true, isActive: false }
const EMPTY_STATS: ErpSyncStats = { customersCount: 0, equipmentsCount: 0, problemsCount: 0, snapshotsCount: 0 }
const NO_PROBLEMS: ErpProblemPreview[] = []
const UNKNOWN_CONNECTION: ErpConnectionStatus = { baseUrl: '', hasApiKey: false, missing: [] }

const toErpSyncForm = (cfg: Record<string, any>): ErpSyncForm => ({
  autoSyncMonthly: cfg.autoSyncMonthly ?? DEFAULT_FORM.autoSyncMonthly,
  isActive: cfg.isActive ?? DEFAULT_FORM.isActive
})

const fetchErpSyncSnapshot = async (tenantId: string): Promise<ErpSyncSnapshot> => {
  try {
    const [cfgRes, probRes] = await Promise.all([
      api.get(`/tenants/${tenantId}/erp-sync/config`),
      api.get(`/tenants/${tenantId}/erp-sync/problems`).catch(() => ({ data: [] }))
    ])

    return {
      config: cfgRes.data?.config ?? null,
      connection: cfgRes.data?.connection ?? UNKNOWN_CONNECTION,
      stats: cfgRes.data?.stats || EMPTY_STATS,
      problems: Array.isArray(probRes.data) ? probRes.data : NO_PROBLEMS
    }
  } catch (error) {
    toast.error('No se pudo cargar la configuración ERP')
    throw error
  }
}

/** Sincronización diaria con HelpCopies ERP: interruptores, estado de la conexión, estadísticas y último resultado. */
export const useErpSyncConfig = (tenantId: string) => {
  const [form, setForm] = useState<ErpSyncForm>(DEFAULT_FORM)

  const { data, isLoading, reload } = useRemoteData(
    tenantId,
    () => fetchErpSyncSnapshot(tenantId),
    snapshot => {
      if (snapshot.config) setForm(toErpSyncForm(snapshot.config))
    }
  )

  const config = data?.config

  return {
    form,
    setForm,
    isLoading,
    reload,
    connection: data?.connection ?? UNKNOWN_CONNECTION,
    stats: data?.stats ?? EMPTY_STATS,
    problems: data?.problems ?? NO_PROBLEMS,
    lastSyncAt: (config?.lastSyncAt as string | undefined) || null,
    lastSyncStatus: (config?.lastSyncStatus as string | undefined) || null,
    lastSyncSummary: config?.lastSyncSummary || null
  }
}
