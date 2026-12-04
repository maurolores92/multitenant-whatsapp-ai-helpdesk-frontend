// ** React Imports
import { useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** API & Hooks
import api from 'src/configs/api'
import { useRemoteData } from 'src/hooks/useRemoteData'

export type ErpAuthType = 'NONE' | 'BEARER_TOKEN' | 'API_KEY' | 'LOGIN_CREDENTIALS'

export interface ErpSyncForm {
  baseUrl: string
  authType: ErpAuthType
  apiKey: string
  apiKeyHeader: string
  loginEndpoint: string
  username: string
  password: string
  customersEndpoint: string
  equipmentsEndpoint: string
  problemsEndpoint: string
  autoSyncMonthly: boolean
  isActive: boolean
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
}

interface ErpSyncSnapshot {
  config: Record<string, any> | null
  stats: ErpSyncStats
  problems: ErpProblemPreview[]
}

const DEFAULT_FORM: ErpSyncForm = {
  baseUrl: 'https://api.helpcopies.com/api',
  authType: 'BEARER_TOKEN',
  apiKey: '',
  apiKeyHeader: 'x-api-key',
  loginEndpoint: '/auth/login',
  username: '',
  password: '',
  customersEndpoint: '/clients',
  equipmentsEndpoint: '/machines',
  problemsEndpoint: '/problems',
  autoSyncMonthly: true,
  isActive: false
}

const EMPTY_STATS: ErpSyncStats = { customersCount: 0, equipmentsCount: 0, problemsCount: 0 }
const NO_PROBLEMS: ErpProblemPreview[] = []

/** Configuración guardada → formulario editable (los vacíos toman el valor por defecto). */
const toErpSyncForm = (cfg: Record<string, any>): ErpSyncForm => ({
  baseUrl: cfg.baseUrl || DEFAULT_FORM.baseUrl,
  authType: cfg.authType || DEFAULT_FORM.authType,
  apiKey: cfg.apiKey || '',
  apiKeyHeader: cfg.apiKeyHeader || DEFAULT_FORM.apiKeyHeader,
  loginEndpoint: cfg.loginEndpoint || DEFAULT_FORM.loginEndpoint,
  username: cfg.username || '',
  password: cfg.password || '',
  customersEndpoint: cfg.customersEndpoint || DEFAULT_FORM.customersEndpoint,
  equipmentsEndpoint: cfg.equipmentsEndpoint || DEFAULT_FORM.equipmentsEndpoint,
  problemsEndpoint: cfg.problemsEndpoint || DEFAULT_FORM.problemsEndpoint,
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
      stats: cfgRes.data?.stats || EMPTY_STATS,
      problems: Array.isArray(probRes.data) ? probRes.data : NO_PROBLEMS
    }
  } catch (error) {
    toast.error('No se pudo cargar la configuración ERP')
    throw error
  }
}

/** Configuración de la sincronización con HelpCopies ERP: formulario editable, estadísticas y último resultado. */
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
    stats: data?.stats ?? EMPTY_STATS,
    problems: data?.problems ?? NO_PROBLEMS,
    lastSyncAt: (config?.lastSyncAt as string | undefined) || null,
    lastSyncStatus: (config?.lastSyncStatus as string | undefined) || null,
    lastSyncSummary: config?.lastSyncSummary || null
  }
}
