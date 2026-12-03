// ** MUI Imports
import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'

// ** Types
import { DashboardAlert } from './types'

/** Avisos que requieren acción (línea desconectada, IA apagada, error de envíos). Sin avisos no muestra nada. */
const AttentionAlerts = ({ alerts }: { alerts: DashboardAlert[] }) => {
  if (alerts.length === 0) return null

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {alerts.map(alert => (
        <Alert key={alert.key} severity={alert.severity}>
          {alert.message}
        </Alert>
      ))}
    </Box>
  )
}

export default AttentionAlerts
