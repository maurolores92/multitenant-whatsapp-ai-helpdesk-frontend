// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import DialogContentText from '@mui/material/DialogContentText'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** API & Custom Components
import api from 'src/configs/api'
import Icon from 'src/@core/components/icon'

const DESTINATIONS = {
  SUPPLIES: { label: 'Insumos', url: (id: string) => `/tickets/${id}/move-to-supplies` },
  TECHNICAL_SUPPORT: { label: 'Soporte Técnico', url: (id: string) => `/tickets/supplies/${id}/move-to-support` }
}

interface Props {
  ticketId: string
  to: keyof typeof DESTINATIONS
  onMoved: () => void
}

/** Pasa un ticket mal clasificado de Soporte Técnico a Insumos o al revés, con confirmación previa. */
const MoveTicketButton = ({ ticketId, to, onMoved }: Props) => {
  const [open, setOpen] = useState(false)
  const [isMoving, setIsMoving] = useState(false)
  const { label, url } = DESTINATIONS[to]

  const move = async () => {
    setIsMoving(true)
    try {
      await api.patch(url(ticketId))
      toast.success(`El ticket pasó a ${label}`)
      setOpen(false)
      onMoved()
    } catch {
      toast.error(`No se pudo pasar el ticket a ${label}`)
    } finally {
      setIsMoving(false)
    }
  }

  return (
    <>
      <Button
        variant='outlined'
        color='warning'
        startIcon={<Icon icon='tabler:arrows-exchange' />}
        onClick={() => setOpen(true)}
      >
        Pasar a {label}
      </Button>

      <Dialog open={open} onClose={() => !isMoving && setOpen(false)} maxWidth='xs' fullWidth>
        <DialogTitle>Pasar el ticket a {label}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Deja de verse en esta pantalla y aparece en los tickets de {label}. Conserva el estado, el chat y las notas.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 4 }}>
          <Button onClick={() => setOpen(false)} color='secondary' variant='tonal' disabled={isMoving}>
            Cancelar
          </Button>
          <Button onClick={move} variant='contained' disabled={isMoving}>
            {isMoving ? 'Pasando...' : `Pasar a ${label}`}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default MoveTicketButton
