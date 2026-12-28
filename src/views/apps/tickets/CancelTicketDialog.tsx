// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'

// ** Types
import { TicketItem } from './types'

interface Props {
  ticket: TicketItem | null
  onClose: () => void
  onConfirm: (ticket: TicketItem) => Promise<boolean>
}

/**
 * Confirmación para "eliminar" un ticket: no se borra, pasa a Cancelado (queda en el historial y se puede
 * reabrir cambiando el estado).
 */
const CancelTicketDialog = ({ ticket, onClose, onConfirm }: Props) => {
  const [isCancelling, setIsCancelling] = useState(false)

  const handleConfirm = async () => {
    if (!ticket) return
    setIsCancelling(true)
    const ok = await onConfirm(ticket)
    setIsCancelling(false)
    if (ok) onClose()
  }

  return (
    <Dialog open={Boolean(ticket)} onClose={() => !isCancelling && onClose()} maxWidth='xs' fullWidth>
      <DialogTitle>Eliminar ticket #{ticket?.id}</DialogTitle>
      <DialogContent>
        <DialogContentText>
          ¿Eliminar el ticket de <strong>{ticket?.customerName}</strong>
          {ticket?.title ? ` (${ticket.title})` : ''}?
        </DialogContentText>
        <DialogContentText sx={{ mt: 3 }}>
          No se borra: pasa al estado <strong>Cancelado</strong> y sale de los pendientes. Queda en el historial y se
          puede reabrir cambiando su estado.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button color='secondary' disabled={isCancelling} onClick={onClose}>
          Volver
        </Button>
        <Button variant='contained' color='error' disabled={isCancelling} onClick={handleConfirm}>
          {isCancelling ? 'Eliminando...' : 'Eliminar ticket'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default CancelTicketDialog
