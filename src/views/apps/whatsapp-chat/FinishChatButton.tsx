// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import IconButton from '@mui/material/IconButton'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import DialogContentText from '@mui/material/DialogContentText'

// ** Custom Components
import Icon from 'src/@core/components/icon'

interface Props {
  customerName: string

  /** Celular: solo el ícono. */
  compact: boolean
  onFinish: () => void
}

/** Finaliza el chat, con confirmación previa. */
const FinishChatButton = ({ customerName, compact, onFinish }: Props) => {
  const [open, setOpen] = useState(false)

  const confirm = () => {
    setOpen(false)
    onFinish()
  }

  return (
    <>
      {compact ? (
        <IconButton size='small' onClick={() => setOpen(true)} aria-label='Finalizar chat'>
          <Icon icon='tabler:circle-check' />
        </IconButton>
      ) : (
        <Button
          size='small'
          variant='outlined'
          color='success'
          startIcon={<Icon icon='tabler:circle-check' />}
          onClick={() => setOpen(true)}
        >
          Finalizar chat
        </Button>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth='xs' fullWidth>
        <DialogTitle>Finalizar el chat con {customerName}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Los tickets no cambian. Si el cliente vuelve a escribir, empieza un chat nuevo atendido por la IA.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 4 }}>
          <Button onClick={() => setOpen(false)} color='secondary' variant='tonal'>
            Cancelar
          </Button>
          <Button onClick={confirm} variant='contained' color='success'>
            Finalizar chat
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default FinishChatButton
