import { DashboardAlert, ModuleLine } from './types'

/** Avisos de las líneas de WhatsApp de un módulo (solo administradores reciben las líneas). */
export const buildLineAlerts = (lines: ModuleLine[] | null, options: { expectsAi: boolean }): DashboardAlert[] =>
  (lines ?? [])
    .filter(line => line.isActive)
    .flatMap(line => {
      const alerts: DashboardAlert[] = []
      if (line.whatsappStatus !== 'CONNECTED') {
        alerts.push({
          key: `${line.id}-disconnected`,
          severity: 'error',
          message: `La línea "${line.name}" no está conectada a WhatsApp: no se reciben ni se envían mensajes.`
        })
      }
      if (options.expectsAi && !line.aiEnabled) {
        alerts.push({
          key: `${line.id}-ai-off`,
          severity: 'warning',
          message: `La IA de "${line.name}" está desactivada: todos los chats esperan a una persona.`
        })
      }

      return alerts
    })
