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

/** Confirmación para dar de baja (o volver a dar de alta) a un Cliente Contador desde el panel. */
const AccountingClientOptOutDialog = ({ client, onClose, onConfirm }: Props) => {
  const [isSaving, setIsSaving] = useState(false)
  const isOptedOut = Boolean(client?.optedOutAt)

  const handleConfirm = async () => {
    if (!client) return
    setIsSaving(true)
    const ok = await onConfirm(client)
    setIsSaving(false)
    if (ok) onClose()
  }

  return (
    <Dialog open={Boolean(client)} onClose={() => !isSaving && onClose()} maxWidth='xs' fullWidth>
      <DialogTitle>{isOptedOut ? 'Dar de alta' : 'Dar de baja'}</DialogTitle>
      <DialogContent>
        {isOptedOut ? (
          <>
            <Alert severity='warning' sx={{ mb: 4 }}>
              {client?.optOutOrigin === 'WHATSAPP'
                ? 'Este cliente pidió la baja respondiendo BAJA por WhatsApp.'
                : 'Este cliente fue dado de baja desde el panel.'}{' '}
              Dalo de alta solo si te pidió volver a recibir los recordatorios.
            </Alert>
            <DialogContentText>
              ¿Dar de alta a <strong>{client?.name}</strong>? Vuelve a recibir los recordatorios mensuales.
            </DialogContentText>
          </>
        ) : (
          <DialogContentText>
            ¿Dar de baja a <strong>{client?.name}</strong> ({client?.phone})? No recibirá más recordatorios por
            WhatsApp hasta que vuelva a darse de alta. Usalo cuando el cliente pidió no recibirlos.
          </DialogContentText>
        )}
      </DialogContent>
      <DialogActions>
        <Button color='secondary' disabled={isSaving} onClick={onClose}>
          Cancelar
        </Button>
        <Button variant='contained' color={isOptedOut ? 'primary' : 'error'} disabled={isSaving} onClick={handleConfirm}>
          {isSaving ? 'Guardando...' : isOptedOut ? 'Dar de alta' : 'Dar de baja'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AccountingClientOptOutDialog
