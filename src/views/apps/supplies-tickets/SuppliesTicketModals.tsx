// ** MUI Imports
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import Divider from '@mui/material/Divider'
import MenuItem from '@mui/material/MenuItem'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'
import CustomTextField from 'src/@core/components/mui/text-field'
import MoveTicketButton from 'src/views/apps/tickets/MoveTicketButton'
import UnregisteredCustomerChip from 'src/views/apps/tickets/UnregisteredCustomerChip'

// ** Types
import { TicketPriority } from 'src/views/apps/tickets/types'
import {
  getSuppliesStatusMeta,
  PRIORITY_META,
  SUPPLIES_STATUS_OPTIONS,
  SuppliesStatus,
  SuppliesTicketItem
} from './types'

interface DetailProps {
  ticket: SuppliesTicketItem | null
  onClose: () => void
  onEdit: (ticket: SuppliesTicketItem) => void
  onMoved: () => void
}

export const SuppliesTicketDetailModal = ({ ticket, onClose, onEdit, onMoved }: DetailProps) => {
  if (!ticket) return null

  const statusMeta = getSuppliesStatusMeta(ticket.status)
  const priorityMeta = PRIORITY_META[ticket.priority]

  return (
    <Dialog open onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <Typography variant='h6' sx={{ fontWeight: 700 }}>
            {ticket.id}
          </Typography>
          <CustomChip rounded skin='light' size='small' color={statusMeta.color} label={statusMeta.label} />
          <CustomChip rounded skin='light' size='small' color={priorityMeta.color} label={priorityMeta.label} />
        </Box>
        <IconButton size='small' aria-label='Cerrar' onClick={onClose}>
          <Icon icon='tabler:x' />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <Box>
          <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
            Cliente / Contacto
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mt: 0.5 }}>
            <Typography variant='body1' sx={{ fontWeight: 700 }}>
              {ticket.companyName}
            </Typography>
            {ticket.isUnregistered && <UnregisteredCustomerChip />}
            {ticket.customerCode && (
              <CustomChip rounded skin='light' size='small' color='secondary' label={`Cód. ${ticket.customerCode}`} />
            )}
          </Box>
          <Typography variant='body2' sx={{ color: 'text.secondary', mt: 0.5 }}>
            Contacto: {ticket.customerName} • Tel: {ticket.phone}
          </Typography>
          {ticket.address !== '—' && (
            <Typography variant='body2' sx={{ color: 'text.secondary' }}>
              Dirección: {ticket.address}
            </Typography>
          )}
        </Box>

        <Divider />

        <Box>
          <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 700, textTransform: 'uppercase' }}>
            Equipo / Modalidad
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mt: 0.5 }}>
            <Typography variant='body2' sx={{ fontWeight: 600 }}>
              {ticket.reportedEquipment || ticket.equipmentName}
            </Typography>
            {ticket.contractType && (
              <CustomChip rounded skin='light' size='small' color='info' label={ticket.contractType} />
            )}
            {ticket.equipmentSn && (
              <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                S/N: {ticket.equipmentSn}
              </Typography>
            )}
          </Box>
        </Box>

        <Paper variant='outlined' sx={{ p: 2.5, bgcolor: 'action.hover' }}>
          <Typography variant='caption' sx={{ fontWeight: 700, color: 'text.secondary', display: 'block', mb: 1 }}>
            Detalle del Pedido (IA WhatsApp)
          </Typography>
          <Typography variant='body2' sx={{ whiteSpace: 'pre-line' }}>
            {ticket.aiDiagnostic}
          </Typography>
        </Paper>

        {ticket.resolutionNotes && (
          <Paper variant='outlined' sx={{ p: 2.5 }}>
            <Typography variant='caption' sx={{ fontWeight: 700, color: 'text.secondary', display: 'block', mb: 1 }}>
              Notas de Gestión / Cotización
            </Typography>
            <Typography variant='body2' sx={{ whiteSpace: 'pre-line' }}>
              {ticket.resolutionNotes}
            </Typography>
          </Paper>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 3, gap: 2, flexWrap: 'wrap' }}>
        <MoveTicketButton ticketId={ticket.rawId} to='TECHNICAL_SUPPORT' onMoved={onMoved} />
        <Button color='secondary' variant='tonal' onClick={onClose}>
          Cerrar
        </Button>
        <Button
          variant='contained'
          startIcon={<Icon icon='tabler:edit' />}
          onClick={() => {
            onClose()
            onEdit(ticket)
          }}
        >
          Gestionar Pedido
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export interface SuppliesEditForm {
  status: SuppliesStatus
  priority: TicketPriority
  resolutionNotes: string
}

interface EditProps {
  ticket: SuppliesTicketItem | null
  form: SuppliesEditForm
  isSaving: boolean
  onChange: (next: SuppliesEditForm) => void
  onClose: () => void
  onSave: () => void
}

export const SuppliesTicketEditModal = ({ ticket, form, isSaving, onChange, onClose, onSave }: EditProps) => (
  <Dialog open={Boolean(ticket)} onClose={() => !isSaving && onClose()} maxWidth='xs' fullWidth>
    {ticket && (
      <>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Gestionar Pedido {ticket.id}</span>
          <IconButton size='small' aria-label='Cerrar' onClick={onClose}>
            <Icon icon='tabler:x' />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: '10px !important' }}>
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            <strong>{ticket.companyName}</strong> — {ticket.reportedEquipment || ticket.equipmentName}
          </Typography>

          <CustomTextField
            select
            fullWidth
            label='Estado del Pedido'
            value={form.status}
            onChange={e => onChange({ ...form, status: e.target.value as SuppliesStatus })}
          >
            {SUPPLIES_STATUS_OPTIONS.map(opt => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </CustomTextField>

          <CustomTextField
            select
            fullWidth
            label='Prioridad'
            value={form.priority}
            onChange={e => onChange({ ...form, priority: e.target.value as TicketPriority })}
          >
            <MenuItem value='CRITICAL'>Crítica</MenuItem>
            <MenuItem value='HIGH'>Alta</MenuItem>
            <MenuItem value='MEDIUM'>Media</MenuItem>
            <MenuItem value='LOW'>Baja</MenuItem>
          </CustomTextField>

          <CustomTextField
            fullWidth
            multiline
            rows={4}
            label='Notas de Cotización / Entrega'
            placeholder='Ej: Presupuesto enviado por tóner negro, retiro coordinado...'
            value={form.resolutionNotes}
            onChange={e => onChange({ ...form, resolutionNotes: e.target.value })}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button color='secondary' variant='tonal' onClick={onClose} disabled={isSaving}>
            Cancelar
          </Button>
          <Button variant='contained' onClick={onSave} disabled={isSaving}>
            {isSaving ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogActions>
      </>
    )}
  </Dialog>
)
