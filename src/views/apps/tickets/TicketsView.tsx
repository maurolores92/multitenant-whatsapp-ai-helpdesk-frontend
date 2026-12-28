// ** React Imports
import { useContext, useState } from 'react'

// ** MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Table from '@mui/material/Table'
import TableRow from '@mui/material/TableRow'
import TableHead from '@mui/material/TableHead'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import Typography from '@mui/material/Typography'
import CardHeader from '@mui/material/CardHeader'
import TableContainer from '@mui/material/TableContainer'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'

// ** Hooks, Types & Subcomponents
import { TicketItem } from './types'
import { useTicketsData } from './hooks/useTicketsData'
import { useTicketFilters } from './hooks/useTicketFilters'
import { useTicketActions } from './hooks/useTicketActions'
import TicketsStatsCards from './TicketsStatsCards'
import TicketsFilters from './TicketsFilters'
import TicketsTableRow from './TicketsTableRow'
import TicketDetailModal from './TicketDetailModal'
import { TicketOrderModal, TicketEditModal, TicketQuickEditModal } from './TicketModals'
import CancelTicketDialog from './CancelTicketDialog'
import GenerateErpOrderDialog from './GenerateErpOrderDialog'
import TicketPriorityStatusModal from './TicketPriorityStatusModal'
import { AbilityContext } from 'src/layouts/components/acl/Can'

const TABLE_HEADERS = [
  'Ticket / Origen',
  'Razón Social / Equipo',
  'Motivo / Problema',
  'Modalidad',
  'Prioridad / Estado',
  'Orden ERP'
]

const MessageRow = ({ text }: { text: string }) => (
  <TableRow>
    <TableCell colSpan={TABLE_HEADERS.length + 1} align='center' sx={{ py: 8 }}>
      <Typography variant='body2' sx={{ color: 'text.secondary' }}>
        {text}
      </Typography>
    </TableCell>
  </TableRow>
)

/** Tickets de Soporte Técnico generados por la IA desde WhatsApp: listado, filtros y edición. */
const TicketsView = () => {
  const data = useTicketsData()
  const filters = useTicketFilters(data.tickets)
  const actions = useTicketActions(data.fetchData)
  const [selectedTicket, setSelectedTicket] = useState<TicketItem | null>(null)
  const [ticketToCancel, setTicketToCancel] = useState<TicketItem | null>(null)
  const ability = useContext(AbilityContext)
  const canCancelTickets = Boolean(ability?.can('update', 'ticket-cancel'))
  const canGenerateErpOrders = Boolean(ability?.can('create', 'erp-service-order'))

  const renderRows = () => {
    if (data.isLoading) return <MessageRow text='Cargando órdenes de servicio...' />
    if (filters.filteredTickets.length === 0) {
      return <MessageRow text='No se encontraron tickets generados por la IA con los filtros aplicados.' />
    }

    return filters.filteredTickets.map(ticket => (
      <TicketsTableRow
        key={ticket.id}
        ticket={ticket}
        onOpenDetail={setSelectedTicket}
        onQuickEdit={actions.openQuickEdit}
        onCancel={canCancelTickets ? setTicketToCancel : undefined}
        onGenerateErpOrder={canGenerateErpOrders ? actions.openErpOrder : undefined}
      />
    ))
  }

  return (
    <Grid container spacing={6}>
      <TicketsStatsCards counts={filters.counts} />

      <Grid size={12}>
        <Card>
          <CardHeader
            title='Tickets de Soporte Técnico & Órdenes de Servicio'
            subheader='Seguimiento y edición de tickets técnicos generados automáticamente por la IA desde WhatsApp'
            action={
              <CustomChip
                rounded
                skin='light'
                color='info'
                icon={<Icon icon='tabler:robot' fontSize='1rem' />}
                label='Creación Exclusiva por IA WhatsApp'
              />
            }
          />
          <TicketsFilters filters={filters} />
          <TableContainer>
            <Table sx={{ minWidth: 1120 }}>
              <TableHead>
                <TableRow>
                  {TABLE_HEADERS.map(header => (
                    <TableCell key={header}>{header}</TableCell>
                  ))}
                  <TableCell align='right'>Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>{renderRows()}</TableBody>
            </Table>
          </TableContainer>
        </Card>
      </Grid>

      <CancelTicketDialog
        ticket={ticketToCancel}
        onClose={() => setTicketToCancel(null)}
        onConfirm={actions.cancelTicket}
      />
      <GenerateErpOrderDialog
        ticket={actions.erpOrderTicket}
        onClose={actions.closeErpOrder}
        onConfirm={actions.generateErpOrder}
      />
      <TicketOrderModal
        ticket={actions.order.ticket}
        serviceOrderInput={actions.order.serviceOrderInput}
        whatsappMessageInput={actions.order.whatsappMessageInput}
        isSendingOrder={actions.order.isSendingOrder}
        onClose={actions.closeOrderModal}
        onOrderNumberChange={actions.changeOrderNumber}
        onMessageChange={actions.setWhatsappMessageInput}
        onSend={actions.sendOrderToWhatsApp}
      />
      <TicketDetailModal
        ticket={selectedTicket}
        onClose={() => setSelectedTicket(null)}
        onQuickEdit={actions.openQuickEdit}
        onEdit={ticket => {
          setSelectedTicket(null)
          actions.openEdit(ticket)
        }}
        onMoved={() => {
          setSelectedTicket(null)
          data.fetchData()
        }}
      />
      <TicketEditModal
        ticket={actions.editingTicket}
        customers={data.customers}
        problemTypes={data.problemTypes}
        editForm={actions.editForm}
        onChangeForm={actions.setEditForm}
        onClose={actions.closeEdit}
        onSave={actions.saveEdit}
      />
      <TicketPriorityStatusModal
        ticket={actions.priorityStatusTicket}
        onClose={actions.closePriorityStatus}
        onSave={(ticket, values) => actions.savePriorityStatus(ticket, values, () => setSelectedTicket(null))}
      />
      <TicketQuickEditModal
        quickEdit={actions.quickEdit}
        isSaving={actions.isSavingQuickEdit}
        onClose={() => actions.setQuickEdit(null)}
        onChangeValue={value => actions.setQuickEdit(prev => (prev ? { ...prev, selectedValue: value } : null))}
        onSave={() => actions.saveQuickEdit(() => setSelectedTicket(null))}
      />
    </Grid>
  )
}

export default TicketsView
