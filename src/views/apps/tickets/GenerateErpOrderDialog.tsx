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

// ** Types & Helpers
import { TicketItem } from './types'
import { buildErpOrderPreview } from './erpOrderPreview'

interface Props {
  ticket: TicketItem | null
  onClose: () => void

  /** Crea la orden en el ERP; devuelve false si falló (el diálogo queda abierto). */
  onConfirm: (ticket: TicketItem) => Promise<boolean>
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

/** Confirmación de "Generar orden en ERP": muestra lo que se envía y crea la orden sin asignar. */
const GenerateErpOrderDialog = ({ ticket, onClose, onConfirm }: Props) => {
  const [isCreating, setIsCreating] = useState(false)
  const preview = ticket ? buildErpOrderPreview(ticket) : null

  const handleConfirm = async () => {
    if (!ticket) return
    setIsCreating(true)
    await onConfirm(ticket)
    setIsCreating(false)
  }

  return (
    <Dialog open={Boolean(ticket)} onClose={() => !isCreating && onClose()} maxWidth='sm' fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Icon icon='tabler:file-plus' />
        Generar orden en ERP · Ticket #{ticket?.id}
      </DialogTitle>
      {preview && (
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
          {preview.warnings.map(warning => (
            <Alert key={warning} severity='warning'>
              {warning}
            </Alert>
          ))}
        </DialogContent>
      )}
      <DialogActions>
        <Button color='secondary' disabled={isCreating} onClick={onClose}>
          Volver
        </Button>
        <Button
          variant='contained'
          disabled={isCreating}
          onClick={handleConfirm}
          startIcon={<Icon icon='tabler:file-plus' />}
        >
          {isCreating ? 'Creando orden...' : 'Generar orden'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default GenerateErpOrderDialog
