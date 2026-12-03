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
import { AccountingClientItem } from './types'

interface Props {
  client: AccountingClientItem | null
  onClose: () => void
  onConfirm: (client: AccountingClientItem) => Promise<boolean>
}

/** Confirmación para eliminar un Cliente Contador. */
const DeleteAccountingClientDialog = ({ client, onClose, onConfirm }: Props) => {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleConfirm = async () => {
    if (!client) return
    setIsDeleting(true)
    const ok = await onConfirm(client)
    setIsDeleting(false)
    if (ok) onClose()
  }

  return (
    <Dialog open={Boolean(client)} onClose={() => !isDeleting && onClose()} maxWidth='xs' fullWidth>
      <DialogTitle>Eliminar cliente</DialogTitle>
      <DialogContent>
        <DialogContentText>
          ¿Eliminar a <strong>{client?.name}</strong> ({client?.phone})? Dejará de recibir los mensajes mensuales. Esta
          acción no se puede deshacer.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button color='secondary' disabled={isDeleting} onClick={onClose}>
          Cancelar
        </Button>
        <Button variant='contained' color='error' disabled={isDeleting} onClick={handleConfirm}>
          {isDeleting ? 'Eliminando...' : 'Eliminar'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DeleteAccountingClientDialog
