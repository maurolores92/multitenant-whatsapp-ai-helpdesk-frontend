// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import Alert from '@mui/material/Alert'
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

/** Por qué el cliente igual no recibiría mensajes aunque se le vuelva "Respondió" a No. */
const blockedReason = (client: AccountingClientItem | null) => {
  if (client?.optedOutAt) return 'Está dado de baja: no va a recibir mensajes hasta que se le dé de alta.'
  if (client && !client.isActive) return 'Está inactivo: no va a recibir mensajes hasta que se active.'

  return null
}

/** Confirmación para volver "Respondió" a No y que el cliente reciba de nuevo los mensajes del mes. */
const AccountingClientReplyResetDialog = ({ client, onClose, onConfirm }: Props) => {
  const [isSaving, setIsSaving] = useState(false)
  const blocked = blockedReason(client)

  const handleConfirm = async () => {
    if (!client) return
    setIsSaving(true)
    const ok = await onConfirm(client)
    setIsSaving(false)
    if (ok) onClose()
  }

  return (
    <Dialog open={Boolean(client)} onClose={() => !isSaving && onClose()} maxWidth='xs' fullWidth>
      <DialogTitle>Volver a enviar los mensajes</DialogTitle>
      <DialogContent>
        {blocked && (
          <Alert severity='warning' sx={{ mb: 4 }}>
            {blocked}
          </Alert>
        )}
        <DialogContentText>
          ¿Marcar que <strong>{client?.name}</strong> no respondió? Vuelve a recibir los mensajes programados de este
          mes desde el mensaje inicial, en el próximo horario de la campaña. Si la campaña del mes ya terminó, recibirá
          los mensajes recién el mes que viene.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button color='secondary' disabled={isSaving} onClick={onClose}>
          Cancelar
        </Button>
        <Button variant='contained' disabled={isSaving} onClick={handleConfirm}>
          {isSaving ? 'Guardando...' : 'Sí, marcar como No'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AccountingClientReplyResetDialog
