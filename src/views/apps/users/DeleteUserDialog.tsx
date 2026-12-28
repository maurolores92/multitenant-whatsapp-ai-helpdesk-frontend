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
import { UserItem } from './types'

interface Props {
  user: UserItem | null
  onClose: () => void
  onConfirm: (user: UserItem) => Promise<boolean>
}

/**
 * Confirmación para eliminar un usuario. Deja de aparecer y de poder entrar; su nombre queda en el
 * historial y los chats y tickets abiertos que atendía quedan libres para otro.
 */
const DeleteUserDialog = ({ user, onClose, onConfirm }: Props) => {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleConfirm = async () => {
    if (!user) return
    setIsDeleting(true)
    const ok = await onConfirm(user)
    setIsDeleting(false)
    if (ok) onClose()
  }

  return (
    <Dialog open={Boolean(user)} onClose={() => !isDeleting && onClose()} maxWidth='xs' fullWidth>
      <DialogTitle>Eliminar usuario</DialogTitle>
      <DialogContent>
        <DialogContentText>
          ¿Eliminar a <strong>{user?.name}</strong> ({user?.email})?
        </DialogContentText>
        <DialogContentText sx={{ mt: 3 }}>
          No va a poder volver a entrar y deja de aparecer en el listado. Su nombre queda en el historial de chats y
          tickets, y los chats y tickets abiertos que tenía asignados quedan libres para que otro los tome.
        </DialogContentText>
        <DialogContentText sx={{ mt: 3, color: 'error.main' }}>Esta acción no se puede deshacer.</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button color='secondary' disabled={isDeleting} onClick={onClose}>
          Volver
        </Button>
        <Button variant='contained' color='error' disabled={isDeleting} onClick={handleConfirm}>
          {isDeleting ? 'Eliminando...' : 'Eliminar usuario'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DeleteUserDialog
