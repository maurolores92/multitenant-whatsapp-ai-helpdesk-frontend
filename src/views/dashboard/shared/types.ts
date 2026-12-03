export interface ModuleLine {
  id: string
  name: string
  whatsappPhone?: string | null
  whatsappStatus: 'CONNECTED' | 'CONNECTING' | 'DISCONNECTED'
  isActive: boolean
  aiEnabled: boolean
}

export type ChipColor = 'primary' | 'secondary' | 'success' | 'error' | 'warning' | 'info'

export interface DashboardAlert {
  key: string
  severity: 'error' | 'warning' | 'info'
  message: string
}
