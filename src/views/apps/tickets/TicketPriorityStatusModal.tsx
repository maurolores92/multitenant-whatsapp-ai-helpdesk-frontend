// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import MenuItem from '@mui/material/MenuItem'
import IconButton from '@mui/material/IconButton'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Types
import { TicketItem, TicketPriority, TicketStatus, TICKET_PRIORITY_META, TICKET_STATUS_META } from './types'

export interface PriorityStatusValues {
  priority: TicketPriority
  status: TicketStatus
}

interface Props {
  ticket: TicketItem | null
  onClose: () => void

  /** Guarda los cambios; devuelve false si falló (el modal queda abierto). */
  onSave: (ticket: TicketItem, values: PriorityStatusValues) => Promise<boolean>
}

interface FormProps {
  ticket: TicketItem
  onClose: () => void
  onSave: Props['onSave']
}

/** Contenido del modal: se monta por ticket, así arranca con su prioridad y estado actuales. */
const PriorityStatusForm = ({ ticket, onClose, onSave }: FormProps) => {
  const [values, setValues] = useState<PriorityStatusValues>({ priority: ticket.priority, status: ticket.status })
  const [isSaving, setIsSaving] = useState(false)
  const hasChanges = values.priority !== ticket.priority || values.status !== ticket.status

  const handleSave = async () => {
    setIsSaving(true)
    await onSave(ticket, values)
    setIsSaving(false)
  }

  return (
    <>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>Prioridad y estado · #{ticket.id}</span>
        <IconButton size='small' aria-label='Cerrar' onClick={onClose} disabled={isSaving}>
          <Icon icon='tabler:x' />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 4, pt: '8px !important' }}>
        <CustomTextField
          select
          fullWidth
          label='Prioridad'
          value={values.priority}
          onChange={e => setValues(prev => ({ ...prev, priority: e.target.value as TicketPriority }))}
        >
          {(Object.keys(TICKET_PRIORITY_META) as TicketPriority[]).map(priority => (
            <MenuItem key={priority} value={priority}>
              {TICKET_PRIORITY_META[priority].label}
            </MenuItem>
          ))}
        </CustomTextField>
        <CustomTextField
          select
          fullWidth
          label='Estado'
          value={values.status}
          onChange={e => setValues(prev => ({ ...prev, status: e.target.value as TicketStatus }))}
        >
          {(Object.keys(TICKET_STATUS_META) as TicketStatus[]).map(status => (
            <MenuItem key={status} value={status}>
              {TICKET_STATUS_META[status].label}
            </MenuItem>
          ))}
        </CustomTextField>
      </DialogContent>
      <DialogActions sx={{ p: 4 }}>
        <Button onClick={onClose} color='secondary' variant='tonal' disabled={isSaving}>
          Cancelar
        </Button>
        <Button onClick={handleSave} variant='contained' disabled={isSaving || !hasChanges}>
          {isSaving ? 'Guardando...' : 'Guardar cambios'}
        </Button>
      </DialogActions>
    </>
  )
}

/** Un solo modal para cambiar la prioridad y el estado de un ticket. */
const TicketPriorityStatusModal = ({ ticket, onClose, onSave }: Props) => (
  <Dialog open={Boolean(ticket)} onClose={onClose} maxWidth='xs' fullWidth>
    {ticket && <PriorityStatusForm key={ticket.rawId ?? ticket.id} ticket={ticket} onClose={onClose} onSave={onSave} />}
  </Dialog>
)

export default TicketPriorityStatusModal
