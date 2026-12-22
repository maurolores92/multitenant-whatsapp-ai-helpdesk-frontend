// ** React Imports
import { ReactNode } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Dialog from '@mui/material/Dialog'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import CircularProgress from '@mui/material/CircularProgress'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'

// ** Hooks, Types & Subcomponents
import { useErpCustomerDetail } from './useErpCustomerDetail'
import EquipmentContractCard from './EquipmentContractCard'
import { CustomerTicket, ErpCustomerDetail, formatDate } from './types'
import { TICKET_STATUS_META, TicketStatus } from '../tickets/types'

interface Props {
  customerId: string | null
  onClose: () => void
}

const Field = ({ label, value }: { label: string; value: ReactNode }) => (
  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
    <Typography variant='caption' sx={{ color: 'text.secondary' }}>
      {label}
    </Typography>
    <Typography variant='body2' sx={{ fontWeight: 600 }}>
      {value || '—'}
    </Typography>
  </Grid>
)

const SectionTitle = ({ children }: { children: ReactNode }) => (
  <Typography variant='subtitle1' sx={{ fontWeight: 700, mt: 4, mb: 2 }}>
    {children}
  </Typography>
)

const TicketRow = ({ ticket }: { ticket: CustomerTicket }) => {
  const status = TICKET_STATUS_META[ticket.status as TicketStatus]

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.5, borderBottom: 1, borderColor: 'divider' }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography noWrap variant='body2' sx={{ fontWeight: 600 }}>
          {ticket.title}
        </Typography>
        <Typography variant='caption' sx={{ color: 'text.secondary' }}>
          {[
            ticket.category === 'SUPPLIES' ? 'Insumos' : 'Soporte Técnico',
            ticket.equipmentName,
            ticket.serviceOrderNumber ? `OS ${ticket.serviceOrderNumber}` : null,
            formatDate(ticket.createdAt)
          ]
            .filter(Boolean)
            .join(' · ')}
        </Typography>
      </Box>
      <CustomChip
        rounded
        size='small'
        skin='light'
        color={status?.color ?? 'secondary'}
        label={status?.label ?? ticket.status}
      />
    </Box>
  )
}

const CustomerDetailContent = ({ detail }: { detail: ErpCustomerDetail }) => (
  <>
    <Grid container spacing={3}>
      <Field label='Código de cliente' value={detail.externalCode ?? 'No registrado en el ERP'} />
      <Field label='Razón social' value={detail.companyName} />
      <Field label='CUIT' value={detail.cuit} />
      <Field label='Teléfono' value={detail.phone} />
      <Field label='Email' value={detail.email} />
      <Field label='Dirección' value={[detail.address, detail.locality].filter(Boolean).join(', ')} />
    </Grid>

    <SectionTitle>Equipos y contratos ({detail.equipments.length})</SectionTitle>
    {detail.equipments.length === 0 ? (
      <Typography variant='body2' sx={{ color: 'text.secondary' }}>
        El cliente no tiene equipos sincronizados.
      </Typography>
    ) : (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {detail.equipments.map(equipment => (
          <EquipmentContractCard key={equipment.id} equipment={equipment} />
        ))}
      </Box>
    )}

    <SectionTitle>Últimos tickets</SectionTitle>
    {detail.tickets.length === 0 ? (
      <Typography variant='body2' sx={{ color: 'text.secondary' }}>
        Sin tickets generados.
      </Typography>
    ) : (
      detail.tickets.map(ticket => <TicketRow key={ticket.id} ticket={ticket} />)
    )}
  </>
)

/** Detalle de un cliente: datos, equipos con su contrato y cobertura, y últimos tickets. */
const ErpCustomerDetailDialog = ({ customerId, onClose }: Props) => {
  const { detail, isLoading } = useErpCustomerDetail(customerId)

  return (
    <Dialog open={customerId !== null} onClose={onClose} fullWidth maxWidth='md' scroll='body'>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant='h5' noWrap>
            {detail?.name ?? 'Cliente'}
          </Typography>
          {detail && (
            <Typography variant='caption' sx={{ color: 'text.secondary' }}>
              Datos al {formatDate(detail.updatedAt, true)}
            </Typography>
          )}
        </Box>
        <IconButton aria-label='Cerrar' onClick={onClose}>
          <Icon icon='tabler:x' />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ pb: 6 }}>
        {detail ? (
          <CustomerDetailContent detail={detail} />
        ) : (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            {isLoading ? (
              <CircularProgress />
            ) : (
              <Typography sx={{ color: 'text.secondary' }}>No se pudo cargar el cliente.</Typography>
            )}
          </Box>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default ErpCustomerDetailDialog
