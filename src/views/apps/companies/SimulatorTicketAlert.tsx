// ** MUI Imports
import Alert from '@mui/material/Alert'
import Typography from '@mui/material/Typography'

// ** Helpers
import { describeTicketPreview, SimulatorTicketPreview } from './simulatorTicketPreview'

/** Qué ticket generaría esta respuesta por WhatsApp. */
const SimulatorTicketAlert = ({ preview }: { preview: SimulatorTicketPreview }) => {
  const { title, detail } = describeTicketPreview(preview)

  return (
    <Alert severity='success' sx={{ mt: 1 }}>
      <Typography variant='body2' sx={{ fontWeight: 700 }}>
        {title}
      </Typography>
      <Typography variant='caption'>{detail}</Typography>
    </Alert>
  )
}

export default SimulatorTicketAlert
