// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import Typography from '@mui/material/Typography'
import DialogTitle from '@mui/material/DialogTitle'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Hooks, Types & Helpers
import { useAuth } from 'src/hooks/useAuth'
import { TicketItem } from './types'
import { buildErpOrderNote, buildErpOrderPreview } from './erpOrderPreview'

/** Mismo límite que aceptan el backend y el ERP. */
const MAX_NOTE_LENGTH = 5000

interface Props {
  ticket: TicketItem | null
  onClose: () => void

  /** Crea la orden en el ERP con la observación revisada; devuelve false si falló (el diálogo queda abierto). */
  onConfirm: (ticket: TicketItem, note: string) => Promise<boolean>
}

const PreviewRow = ({ label, value }: { label: string; value: string }) => (
  <Box sx={{ display: 'flex', gap: 2, py: 1, borderBottom: theme => `1px solid ${theme.palette.divider}` }}>
    <Typography variant='body2' sx={{ color: 'text.secondary', minWidth: 120 }}>
      {label}
    </Typography>
    <Typography variant='body2' sx={{ fontWeight: 600 }}>
      {value}
    </Typography>
  </Box>
)

interface FormProps {
  ticket: TicketItem
  onClose: () => void
  onConfirm: Props['onConfirm']
}

/** Contenido del diálogo: se monta por ticket, así la observación arranca con la propuesta de ese ticket. */
const GenerateErpOrderForm = ({ ticket, onClose, onConfirm }: FormProps) => {
  const { user } = useAuth()
  const preview = buildErpOrderPreview(ticket)
  const [note, setNote] = useState(() => buildErpOrderNote(ticket, user?.name || ''))
  const [isCreating, setIsCreating] = useState(false)
  const isNoteTooLong = note.length > MAX_NOTE_LENGTH

  const handleConfirm = async () => {
    setIsCreating(true)
    await onConfirm(ticket, note.trim())
    setIsCreating(false)
  }

  return (
    <>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Icon icon='tabler:file-plus' />
        Generar orden en ERP · Ticket #{ticket.id}
      </DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Typography variant='body2'>
          Se crea la orden de servicio en el ERP <strong>sin asignar</strong>, a nombre del usuario &quot;WhatsApp
          IA&quot;. Después podés avisarle el número al cliente por WhatsApp.
        </Typography>
        <Box>
          <PreviewRow label='Tipo de orden' value={preview.category} />
          <PreviewRow label='Cliente' value={preview.customer} />
          <PreviewRow label='Equipo' value={preview.equipment} />
          <PreviewRow label='Problema' value={preview.problem} />
          <PreviewRow label='Prioridad' value={preview.priority} />
        </Box>
        <CustomTextField
          fullWidth
          multiline
          minRows={4}
          label='Observación'
          value={note}
          onChange={e => setNote(e.target.value)}
          error={isNoteTooLong}
          helperText={
            isNoteTooLong
              ? `Máximo ${MAX_NOTE_LENGTH} caracteres`
              : 'Es lo que queda en Observaciones de la orden. Vacía, el ERP la arma con el reclamo.'
          }
        />
        {preview.warnings.map(warning => (
          <Alert key={warning} severity='warning'>
            {warning}
          </Alert>
        ))}
      </DialogContent>
      <DialogActions>
        <Button color='secondary' disabled={isCreating} onClick={onClose}>
          Volver
        </Button>
        <Button
          variant='contained'
          disabled={isCreating || isNoteTooLong}
          onClick={handleConfirm}
          startIcon={<Icon icon='tabler:file-plus' />}
        >
          {isCreating ? 'Creando orden...' : 'Generar orden'}
        </Button>
      </DialogActions>
    </>
  )
}

/** Confirmación de "Generar orden en ERP": muestra lo que se envía, permite editar la observación y crea la orden. */
const GenerateErpOrderDialog = ({ ticket, onClose, onConfirm }: Props) => (
  <Dialog open={Boolean(ticket)} onClose={onClose} maxWidth='sm' fullWidth>
    {ticket && (
      <GenerateErpOrderForm key={ticket.rawId ?? ticket.id} ticket={ticket} onClose={onClose} onConfirm={onConfirm} />
    )}
  </Dialog>
)

export default GenerateErpOrderDialog
