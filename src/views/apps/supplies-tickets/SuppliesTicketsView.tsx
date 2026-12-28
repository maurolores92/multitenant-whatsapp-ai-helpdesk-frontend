// ** React Imports
import { useMemo, useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Table from '@mui/material/Table'
import Tooltip from '@mui/material/Tooltip'
import TableRow from '@mui/material/TableRow'
import MenuItem from '@mui/material/MenuItem'
import TableHead from '@mui/material/TableHead'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import CardHeader from '@mui/material/CardHeader'
import TableContainer from '@mui/material/TableContainer'
import InputAdornment from '@mui/material/InputAdornment'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'
import CustomTextField from 'src/@core/components/mui/text-field'
import UnregisteredCustomerChip from 'src/views/apps/tickets/UnregisteredCustomerChip'

// ** Hooks, Types & Subcomponents
import { useSuppliesTickets } from './useSuppliesTickets'
import {
  getSuppliesStatusMeta,
  PRIORITY_META,
  SUPPLIES_STATUS_OPTIONS,
  SuppliesRegistrationFilter,
  SuppliesStatus,
  SuppliesTicketItem
} from './types'
import SuppliesTicketsStatsCards from './SuppliesTicketsStatsCards'
import { SuppliesEditForm, SuppliesTicketDetailModal, SuppliesTicketEditModal } from './SuppliesTicketModals'

const TABLE_HEADERS = ['Ticket / Fecha', 'Cliente / Contacto', 'Equipo / Contrato', 'Pedido de Insumo', 'Prioridad', 'Estado']

const toEditableStatus = (status: SuppliesTicketItem['status']): SuppliesStatus =>
  SUPPLIES_STATUS_OPTIONS.some(opt => opt.value === status) ? (status as SuppliesStatus) : 'IN_PROGRESS'

/** Pantalla simplificada de Tickets de Insumos (compras de insumos de clientes TyM 1/2 y no registrados). */
const SuppliesTicketsView = () => {
  const { tickets, isLoading, isSaving, reload, updateTicket } = useSuppliesTickets()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [registrationFilter, setRegistrationFilter] = useState<SuppliesRegistrationFilter>('ALL')
  const [selectedTicket, setSelectedTicket] = useState<SuppliesTicketItem | null>(null)
  const [editingTicket, setEditingTicket] = useState<SuppliesTicketItem | null>(null)
  const [editForm, setEditForm] = useState<SuppliesEditForm>({
    status: 'OPEN',
    priority: 'MEDIUM',
    resolutionNotes: ''
  })

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase()

    return tickets.filter(ticket => {
      if (statusFilter !== 'ALL' && toEditableStatus(ticket.status) !== statusFilter) return false
      if (registrationFilter === 'REGISTERED' && ticket.isUnregistered) return false
      if (registrationFilter === 'UNREGISTERED' && !ticket.isUnregistered) return false
      if (!q) return true

      return [
        ticket.id,
        ticket.customerName,
        ticket.companyName,
        ticket.customerCode,
        ticket.phone,
        ticket.equipmentName,
        ticket.reportedEquipment,
        ticket.contractType,
        ticket.description,
        ticket.aiDiagnostic
      ].some(val => (val || '').toLowerCase().includes(q))
    })
  }, [tickets, search, statusFilter, registrationFilter])

  const counts = useMemo(
    () => ({
      total: tickets.length,
      pending: tickets.filter(t => t.status === 'OPEN').length,
      inProgress: tickets.filter(t => !['OPEN', 'RESOLVED', 'CANCELLED'].includes(t.status)).length,
      resolved: tickets.filter(t => t.status === 'RESOLVED').length
    }),
    [tickets]
  )

  const openEdit = (ticket: SuppliesTicketItem) => {
    setEditingTicket(ticket)
    setEditForm({
      status: toEditableStatus(ticket.status),
      priority: ticket.priority,
      resolutionNotes: ticket.resolutionNotes
    })
  }

  const handleSaveEdit = async () => {
    if (!editingTicket) return
    const ok = await updateTicket(editingTicket.rawId, editForm)
    if (ok) setEditingTicket(null)
  }

  const renderRows = () => {
    if (isLoading) {
      return (
        <TableRow>
          <TableCell colSpan={TABLE_HEADERS.length + 1} align='center' sx={{ py: 8 }}>
            <Typography variant='body2' sx={{ color: 'text.secondary' }}>
              Cargando pedidos de insumos...
            </Typography>
          </TableCell>
        </TableRow>
      )
    }

    if (filteredTickets.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={TABLE_HEADERS.length + 1} align='center' sx={{ py: 8 }}>
            <Typography variant='body2' sx={{ color: 'text.secondary' }}>
              No se encontraron tickets de insumos con los filtros aplicados.
            </Typography>
          </TableCell>
        </TableRow>
      )
    }

    return filteredTickets.map(ticket => {
      const statusMeta = getSuppliesStatusMeta(ticket.status)
      const priorityMeta = PRIORITY_META[ticket.priority]

      return (
        <TableRow key={ticket.rawId} hover>
          <TableCell>
            <Typography variant='body2' sx={{ fontWeight: 700, color: 'primary.main' }}>
              {ticket.id}
            </Typography>
            <Typography variant='caption' sx={{ color: 'text.secondary' }}>
              {ticket.time}
            </Typography>
          </TableCell>

          <TableCell>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography variant='body2' sx={{ fontWeight: 600 }}>
                {ticket.companyName}
              </Typography>
              {ticket.isUnregistered && <UnregisteredCustomerChip />}
            </Box>
            <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block' }}>
              {ticket.phone}
            </Typography>
          </TableCell>

          <TableCell>
            <Typography variant='body2' sx={{ fontWeight: 500 }}>
              {ticket.reportedEquipment || ticket.equipmentName}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mt: 0.5 }}>
              {ticket.contractType && (
                <CustomChip rounded skin='light' size='small' color='info' label={ticket.contractType} />
              )}
              {ticket.equipmentSn && (
                <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                  S/N: {ticket.equipmentSn}
                </Typography>
              )}
            </Box>
          </TableCell>

          <TableCell sx={{ maxWidth: 300 }}>
            <Typography variant='body2' noWrap sx={{ fontWeight: 500 }}>
              {ticket.description || ticket.title}
            </Typography>
            <Typography variant='caption' noWrap sx={{ color: 'text.secondary', display: 'block' }}>
              {ticket.aiDiagnostic}
            </Typography>
          </TableCell>

          <TableCell>
            <CustomChip rounded skin='light' size='small' color={priorityMeta.color} label={priorityMeta.label} />
          </TableCell>

          <TableCell>
            <CustomChip rounded skin='light' size='small' color={statusMeta.color} label={statusMeta.label} />
          </TableCell>

          <TableCell align='right'>
            <Tooltip title='Ver detalle'>
              <IconButton size='small' color='info' aria-label='Ver detalle' onClick={() => setSelectedTicket(ticket)}>
                <Icon icon='tabler:eye' fontSize='1.125rem' />
              </IconButton>
            </Tooltip>
            <Tooltip title='Gestionar pedido'>
              <IconButton size='small' color='primary' aria-label='Gestionar pedido' onClick={() => openEdit(ticket)}>
                <Icon icon='tabler:edit' fontSize='1.125rem' />
              </IconButton>
            </Tooltip>
          </TableCell>
        </TableRow>
      )
    })
  }

  return (
    <Grid container spacing={6}>
      <SuppliesTicketsStatsCards counts={counts} />

      <Grid size={12}>
        <Card>
          <CardHeader
            title='Tickets de Insumos'
            subheader='Solicitudes de compra de insumos creadas por la IA (clientes TyM 1/2 y no registrados)'
            action={
              <CustomChip
                rounded
                skin='light'
                color='info'
                icon={<Icon icon='tabler:package' fontSize='1rem' />}
                label='Compras de Insumos'
              />
            }
          />

          <Box sx={{ px: 5, pb: 4, display: 'flex', gap: 2.5, flexWrap: 'wrap' }}>
            <CustomTextField
              size='small'
              placeholder='Buscar por cliente, equipo, teléfono o insumo...'
              value={search}
              onChange={e => setSearch(e.target.value)}
              sx={{ flex: '1 1 260px' }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position='start'>
                      <Icon icon='tabler:search' fontSize='1.1rem' />
                    </InputAdornment>
                  )
                }
              }}
            />

            <CustomTextField
              select
              size='small'
              label='Estado'
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              sx={{ minWidth: 160 }}
            >
              <MenuItem value='ALL'>Todos</MenuItem>
              {SUPPLIES_STATUS_OPTIONS.map(opt => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </CustomTextField>

            <CustomTextField
              select
              size='small'
              label='Cliente'
              value={registrationFilter}
              onChange={e => setRegistrationFilter(e.target.value as SuppliesRegistrationFilter)}
              sx={{ minWidth: 190 }}
            >
              <MenuItem value='ALL'>Todos</MenuItem>
              <MenuItem value='REGISTERED'>Clientes ERP (TyM)</MenuItem>
              <MenuItem value='UNREGISTERED'>No Registrados</MenuItem>
            </CustomTextField>
          </Box>

          <TableContainer>
            <Table sx={{ minWidth: 920 }}>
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

      <SuppliesTicketDetailModal
        ticket={selectedTicket}
        onClose={() => setSelectedTicket(null)}
        onEdit={openEdit}
        onMoved={() => {
          setSelectedTicket(null)
          reload()
        }}
      />
      <SuppliesTicketEditModal
        ticket={editingTicket}
        form={editForm}
        isSaving={isSaving}
        onChange={setEditForm}
        onClose={() => setEditingTicket(null)}
        onSave={handleSaveEdit}
      />
    </Grid>
  )
}

export default SuppliesTicketsView
