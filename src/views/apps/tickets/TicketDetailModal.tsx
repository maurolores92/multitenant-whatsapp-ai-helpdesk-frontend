// ** React Imports
import { ReactNode, useContext } from 'react'

// ** Next Import
import Link from 'next/link'

// ** MUI Imports
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Alert from '@mui/material/Alert'
import Paper from '@mui/material/Paper'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'
import { AbilityContext } from 'src/layouts/components/acl/Can'

// ** Types & Subcomponents
import {
  TicketItem,
  TicketQuickEditField,
  TICKET_PRIORITY_META,
  TICKET_REASON_META,
  TICKET_SOURCE_META,
  TICKET_STATUS_META
} from './types'
import { buildTicketChatHref, MISSING_VALUE } from './ticketMapper'
import UnregisteredCustomerChip from './UnregisteredCustomerChip'
import MoveTicketButton from './MoveTicketButton'

interface Props {
  ticket: TicketItem | null
  onClose: () => void
  onQuickEdit: (ticket: TicketItem, field: TicketQuickEditField) => void

  /** Abre la edición completa del ticket (cierra este detalle). */
  onEdit: (ticket: TicketItem) => void
  onMoved: () => void
}

const DetailField = ({ label, children, color }: { label: ReactNode; children: ReactNode; color?: string }) => (
  <Grid size={{ xs: 12, sm: 6 }}>
    <Typography variant='caption' sx={{ color: 'text.secondary' }}>
      {label}
    </Typography>
    <Typography variant='body2' sx={{ fontWeight: 600, color }}>
      {children}
    </Typography>
  </Grid>
)

const DetailSection = ({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) => (
  <Paper variant='outlined' sx={{ p: 3 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 1.5 }}>
      <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
        {title}
      </Typography>
      {action}
    </Box>
    <Grid container spacing={2}>
      {children}
    </Grid>
  </Paper>
)

const QuickEditChip = ({ label, color, onClick }: { label: string; color?: any; onClick: () => void }) => (
  <CustomChip
    rounded
    skin='light'
    size='small'
    color={color}
    label={label}
    onClick={onClick}
    sx={{ cursor: 'pointer' }}
  />
)

/** Detalle de un ticket: diagnóstico IA, datos del cliente y del equipo, con edición rápida de chips. */
const TicketDetailModal = ({ ticket, onClose, onQuickEdit, onEdit, onMoved }: Props) => {
  const ability = useContext(AbilityContext)

  if (!ticket) return <Dialog open={false} onClose={onClose} />

  const isOnsite = ticket.serviceType === 'ONSITE_PHYSICAL'
  const sourceMeta = TICKET_SOURCE_META[ticket.source]
  const scheduledLabel = ticket.scheduledDate ? ` • ${new Date(ticket.scheduledDate).toLocaleDateString('es-AR')}` : ''

  return (
    <Dialog open onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Icon icon='tabler:ticket' />
          <span>Detalle del Ticket #{ticket.id}</span>
        </Box>
        <IconButton size='small' aria-label='Cerrar' onClick={onClose}>
          <Icon icon='tabler:x' />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: '8px !important' }}>
        <Box
          sx={{
            p: 3,
            borderRadius: 1,
            bgcolor: 'action.hover',
            borderLeft: theme => `4px solid ${isOnsite ? theme.palette.warning.main : theme.palette.success.main}`
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
              {ticket.title}
            </Typography>
            <CustomChip
              rounded
              skin='light'
              size='small'
              color={sourceMeta.color}
              icon={<Icon icon={sourceMeta.icon} fontSize='0.9rem' />}
              label={sourceMeta.label}
            />
          </Box>
          <Typography variant='body2' sx={{ whiteSpace: 'pre-wrap' }}>
            {ticket.aiDiagnostic}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1.5, mt: 2.5, flexWrap: 'wrap' }}>
            <QuickEditChip
              label={TICKET_REASON_META[ticket.reason].label}
              color={TICKET_REASON_META[ticket.reason].color}
              onClick={() => onQuickEdit(ticket, 'reason')}
            />
            <QuickEditChip
              label={isOnsite ? 'Visita Presencial' : 'Remoto WhatsApp'}
              color={isOnsite ? 'error' : 'info'}
              onClick={() => onQuickEdit(ticket, 'serviceType')}
            />
            <QuickEditChip
              label={`Prioridad: ${TICKET_PRIORITY_META[ticket.priority]?.label ?? ticket.priority}`}
              onClick={() => onQuickEdit(ticket, 'priority')}
            />
            <QuickEditChip
              label={TICKET_STATUS_META[ticket.status].label}
              color={TICKET_STATUS_META[ticket.status].color}
              onClick={() => onQuickEdit(ticket, 'status')}
            />
          </Box>
        </Box>

        <DetailSection title='Datos del Cliente' action={ticket.isUnregistered ? <UnregisteredCustomerChip /> : null}>
          <DetailField label='Contacto'>{ticket.customerName}</DetailField>
          <DetailField label={`Razón Social ${ticket.customerCode ? `(${ticket.customerCode})` : ''}`}>
            {ticket.companyName}
          </DetailField>
          <DetailField label='WhatsApp' color='success.main'>
            {ticket.phone}
          </DetailField>
          <DetailField label='Dirección'>{ticket.address}</DetailField>
        </DetailSection>

        <DetailSection title='Equipo & Clasificación ERP'>
          <DetailField label='Equipo'>{ticket.equipmentName}</DetailField>
          {ticket.reportedEquipment ? (
            <DetailField label='Equipo informado por el cliente'>{ticket.reportedEquipment}</DetailField>
          ) : (
            <DetailField label='Número de Serie'>{ticket.equipmentSn}</DetailField>
          )}
          <DetailField label='Problema ERP Asociado'>
            {ticket.problemTypeName || TICKET_REASON_META[ticket.reason]?.label || MISSING_VALUE}
          </DetailField>
          <DetailField label='Orden ERP / Fecha Visita'>
            {ticket.serviceOrderNumber || 'Sin orden'}
            {scheduledLabel}
          </DetailField>
        </DetailSection>

        {ticket.resolutionNotes && <Alert severity='success'>{ticket.resolutionNotes}</Alert>}
      </DialogContent>
      <DialogActions sx={{ p: 4, gap: 2, flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <Button
          component={Link}
          href={buildTicketChatHref(ticket.conversationId)}
          variant='outlined'
          color='success'
          startIcon={<Icon icon='tabler:brand-whatsapp' />}
        >
          Ir a WhatsApp Chat
        </Button>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Button variant='outlined' startIcon={<Icon icon='tabler:edit' />} onClick={() => onEdit(ticket)}>
            Editar Completo
          </Button>
          {ticket.rawId && ability?.can('update', 'ticket-category') && (
            <MoveTicketButton ticketId={ticket.rawId} to='SUPPLIES' onMoved={onMoved} />
          )}
          <Button onClick={onClose} color='secondary' variant='tonal'>
            Cerrar
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  )
}

export default TicketDetailModal
