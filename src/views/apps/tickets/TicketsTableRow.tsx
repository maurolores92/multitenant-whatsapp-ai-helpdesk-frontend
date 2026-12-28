// ** MUI Imports
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'

// ** Types & Subcomponents
import {
  TicketItem,
  TicketQuickEditField,
  TICKET_PRIORITY_META,
  TICKET_REASON_META,
  TICKET_SOURCE_META,
  TICKET_STATUS_META
} from './types'
import UnregisteredCustomerChip from './UnregisteredCustomerChip'
import { canGenerateErpOrder } from './erpOrderPreview'
import { describeTicketEquipment } from './ticketMapper'

interface Props {
  ticket: TicketItem
  onOpenDetail: (ticket: TicketItem) => void
  onQuickEdit: (ticket: TicketItem, field: TicketQuickEditField) => void

  /** Solo para quien puede editar tickets: pasa el ticket a Cancelado (con confirmación) */
  onCancel?: (ticket: TicketItem) => void

  /** Solo con el permiso de generar órdenes en el ERP: crea la orden del ticket (con confirmación) */
  onGenerateErpOrder?: (ticket: TicketItem) => void
}

type ChipColor = 'error' | 'warning' | 'info' | 'primary' | 'secondary' | 'success'

const EditableChip = ({ label, color, onClick }: { label: string; color: ChipColor; onClick: () => void }) => (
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

const SecondaryText = ({ children }: { children: React.ReactNode }) => (
  <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block' }}>
    {children}
  </Typography>
)

/** Fila del listado de Tickets. Los chips de motivo, modalidad, prioridad y estado abren la edición rápida. */
const TicketsTableRow = ({ ticket, onOpenDetail, onQuickEdit, onCancel, onGenerateErpOrder }: Props) => {
  const isOnsite = ticket.serviceType === 'ONSITE_PHYSICAL'
  const statusMeta = TICKET_STATUS_META[ticket.status] || TICKET_STATUS_META.OPEN
  const reasonMeta = TICKET_REASON_META[ticket.reason] || TICKET_REASON_META.OTHER
  const sourceMeta = TICKET_SOURCE_META[ticket.source] || TICKET_SOURCE_META.AI_WHATSAPP
  const stopRowClick = (e: React.MouseEvent) => e.stopPropagation()

  // Los resueltos o ya cancelados no se eliminan (no alterar el historial de resolución)
  const canCancel = Boolean(onCancel) && ticket.status !== 'RESOLVED' && ticket.status !== 'CANCELLED'
  const showGenerateErpOrder = Boolean(onGenerateErpOrder) && canGenerateErpOrder(ticket)

  return (
    <TableRow hover onClick={() => onOpenDetail(ticket)} sx={{ cursor: 'pointer' }}>
      <TableCell>
        <Typography variant='body2' sx={{ fontWeight: 700, color: 'primary.main' }}>
          #{ticket.id}
        </Typography>
        <CustomChip
          rounded
          skin='light'
          size='small'
          color={sourceMeta.color}
          icon={<Icon icon={sourceMeta.icon} fontSize='0.8rem' />}
          label={sourceMeta.label}
          sx={{ height: 20, fontSize: '0.68rem', my: 0.5 }}
        />
        <Typography variant='caption' sx={{ color: 'text.disabled', display: 'block' }}>
          {ticket.time}
        </Typography>
      </TableCell>

      {/* Razón social con el equipo como subtítulo (sin número de serie: está en el detalle) */}
      <TableCell sx={{ minWidth: 260 }}>
        <Typography variant='body2' sx={{ fontWeight: 600 }}>
          {ticket.companyName}
        </Typography>
        <SecondaryText>{describeTicketEquipment(ticket)}</SecondaryText>
        <Typography variant='caption' sx={{ color: 'success.main', display: 'block' }}>
          {ticket.phone}
        </Typography>
        {ticket.isUnregistered && <UnregisteredCustomerChip />}
      </TableCell>

      <TableCell onClick={stopRowClick}>
        <EditableChip label={reasonMeta.label} color={reasonMeta.color} onClick={() => onQuickEdit(ticket, 'reason')} />
        {ticket.problemTypeName && <SecondaryText>{ticket.problemTypeName}</SecondaryText>}
      </TableCell>

      <TableCell onClick={stopRowClick}>
        <EditableChip
          label={isOnsite ? 'Visita Presencial' : 'Remoto WhatsApp'}
          color={isOnsite ? 'error' : 'info'}
          onClick={() => onQuickEdit(ticket, 'serviceType')}
        />
      </TableCell>

      <TableCell onClick={stopRowClick}>
        <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>
          <EditableChip
            label={TICKET_PRIORITY_META[ticket.priority]?.label ?? ticket.priority}
            color={TICKET_PRIORITY_META[ticket.priority]?.color ?? 'secondary'}
            onClick={() => onQuickEdit(ticket, 'priority')}
          />
          <EditableChip
            label={statusMeta.label}
            color={statusMeta.color}
            onClick={() => onQuickEdit(ticket, 'status')}
          />
        </Stack>
      </TableCell>

      <TableCell>
        {ticket.serviceOrderNumber ? (
          <CustomChip rounded skin='light' size='small' color='secondary' label={ticket.serviceOrderNumber} />
        ) : (
          <Typography variant='caption' sx={{ color: 'text.disabled' }}>
            Sin N° Orden
          </Typography>
        )}
      </TableCell>

      <TableCell align='right' onClick={stopRowClick}>
        <Stack direction='row' spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
          {showGenerateErpOrder && (
            <Tooltip title='Generar orden en ERP'>
              <IconButton
                size='small'
                color='primary'
                aria-label='Generar orden en ERP'
                onClick={() => onGenerateErpOrder?.(ticket)}
              >
                <Icon icon='tabler:file-plus' fontSize='1.125rem' />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title='Ver Detalle'>
            <IconButton size='small' color='info' aria-label='Ver Detalle' onClick={() => onOpenDetail(ticket)}>
              <Icon icon='tabler:eye' fontSize='1.125rem' />
            </IconButton>
          </Tooltip>
          {canCancel && (
            <Tooltip title='Eliminar (pasa a Cancelado)'>
              <IconButton size='small' color='error' aria-label='Eliminar ticket' onClick={() => onCancel?.(ticket)}>
                <Icon icon='tabler:trash' fontSize='1.125rem' />
              </IconButton>
            </Tooltip>
          )}
        </Stack>
      </TableCell>
    </TableRow>
  )
}

export default TicketsTableRow
