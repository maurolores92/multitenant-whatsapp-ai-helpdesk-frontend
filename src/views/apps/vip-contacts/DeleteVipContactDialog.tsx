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
import { VipContactItem } from './types'

interface Props {
  contact: VipContactItem | null
  onClose: () => void
  onConfirm: (contact: VipContactItem) => Promise<boolean>
}

/** Confirmación para eliminar un Cliente VIP. */
const DeleteVipContactDialog = ({ contact, onClose, onConfirm }: Props) => {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleConfirm = async () => {
    if (!contact) return
    setIsDeleting(true)
    const ok = await onConfirm(contact)
    setIsDeleting(false)
    if (ok) onClose()
  }

  return (
    <Dialog open={Boolean(contact)} onClose={() => !isDeleting && onClose()} maxWidth='xs' fullWidth>
      <DialogTitle>Eliminar Cliente VIP</DialogTitle>
      <DialogContent>
        <DialogContentText>
          ¿Eliminar a <strong>{contact?.name}</strong> ({contact?.phone}) de la lista VIP? La IA de Soporte Técnico
          volverá a responderle.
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

export default DeleteVipContactDialog
