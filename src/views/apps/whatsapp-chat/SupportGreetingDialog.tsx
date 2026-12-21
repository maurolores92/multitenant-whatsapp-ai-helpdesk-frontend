// ** MUI Imports
import Dialog from '@mui/material/Dialog'
import Button from '@mui/material/Button'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import DialogContentText from '@mui/material/DialogContentText'

interface Props {
  open: boolean
  customerName: string
  isSending: boolean
  onClose: () => void
  onSubmit: () => void
}

/** Confirmación antes de enviar el saludo por plantilla al cliente. */
const SupportGreetingDialog = ({ open, customerName, isSending, onClose, onSubmit }: Props) => (
  <Dialog open={open} onClose={onClose} maxWidth='xs' fullWidth>
    <DialogTitle>Enviar saludo a {customerName}</DialogTitle>
    <DialogContent>
      <DialogContentText>
        Se enviará el saludo de Soporte Técnico por WhatsApp. Usalo si el cliente no escribió en las últimas 24 h: vas a
        poder escribirle cuando responda.
      </DialogContentText>
    </DialogContent>
    <DialogActions sx={{ p: 4 }}>
      <Button onClick={onClose} color='secondary' variant='tonal'>
        Cancelar
      </Button>
      <Button onClick={onSubmit} variant='contained' color='success' disabled={isSending}>
        {isSending ? 'Enviando...' : 'Enviar saludo'}
      </Button>
    </DialogActions>
  </Dialog>
)

export default SupportGreetingDialog
