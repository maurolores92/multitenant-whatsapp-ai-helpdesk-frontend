// ** Next Import
import Link from 'next/link'

// ** MUI Imports
import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { GridColDef } from '@mui/x-data-grid'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'
import CustomAvatar from 'src/@core/components/mui/avatar'

// ** Helpers & Types
import { debtorInitials, formatAmount } from 'src/views/apps/collections/debtorFormatters'
import { CollectionVisit } from './types'
import { PAYMENT_METHOD_META, VISIT_STATUS_META, formatVisitDate, visitChatLink, visitTiming } from './visitFormatters'

const TIMING_COLOR = {
  today: 'primary.main',
  overdue: 'error.main',
  upcoming: 'text.primary',
  closed: 'text.secondary'
}

/** Columnas de la agenda de cobros. */
export const buildCollectionVisitColumns = (
  today: string,
  onEdit: (visit: CollectionVisit) => void
): GridColDef<CollectionVisit>[] => [
  {
    field: 'scheduledDate',
    headerName: 'Día y franja',
    flex: 0.8,
    minWidth: 160,
    display: 'flex',
    sortComparator: (a: string, b: string) => a.localeCompare(b),
    renderCell: ({ row }) => {
      const timing = visitTiming(row, today)

      return (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Typography variant='body2' sx={{ fontWeight: 600, color: TIMING_COLOR[timing] }}>
            {timing === 'today' ? 'Hoy' : formatVisitDate(row.scheduledDate)}
          </Typography>
          <Typography variant='caption' sx={{ color: 'text.secondary' }}>
            {row.timeFrom} a {row.timeTo} hs
            {timing === 'overdue' ? ' · atrasada' : ''}
          </Typography>
        </Box>
      )
    }
  },
  {
    field: 'businessName',
    headerName: 'Cliente',
    flex: 1.4,
    minWidth: 240,
    display: 'flex',
    renderCell: ({ row }) => (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, minWidth: 0 }}>
        <CustomAvatar
          skin='light'
          color='primary'
          sx={{ width: 36, height: 36, fontSize: '0.875rem', fontWeight: 600 }}
        >
          {debtorInitials(row.businessName)}
        </CustomAvatar>
        <Box sx={{ overflow: 'hidden' }}>
          <Typography noWrap variant='body2' sx={{ fontWeight: 600, color: 'text.primary' }}>
            {row.businessName}
          </Typography>
          <Typography noWrap variant='caption' sx={{ color: 'text.secondary' }}>
            ID {row.clientCode}
          </Typography>
        </Box>
      </Box>
    )
  },
  {
    field: 'address',
    headerName: 'Domicilio y contacto',
    flex: 1.5,
    minWidth: 240,
    display: 'flex',
    sortable: false,
    renderCell: ({ row }) => (
      <Box sx={{ overflow: 'hidden' }}>
        <Typography noWrap variant='body2' sx={{ color: 'text.primary' }} title={row.address}>
          {row.address}
        </Typography>
        <Typography noWrap variant='caption' sx={{ color: 'text.secondary' }}>
          {row.contactName}
          {row.contactPhone ? ` · ${row.contactPhone}` : ''}
        </Typography>
      </Box>
    )
  },
  {
    field: 'amount',
    headerName: 'A cobrar',
    flex: 0.8,
    minWidth: 150,
    display: 'flex',
    align: 'center',
    headerAlign: 'center',
    renderCell: ({ row }) => (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
        <Typography variant='body1' sx={{ fontWeight: 700, color: 'text.primary' }}>
          {formatAmount(row.status === 'COLLECTED' ? (row.collectedAmount ?? row.amount) : row.amount)}
        </Typography>
        <Typography variant='caption' sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 1 }}>
          <Icon icon={PAYMENT_METHOD_META[row.paymentMethod].icon} fontSize='0.9rem' />
          {PAYMENT_METHOD_META[row.paymentMethod].label}
        </Typography>
      </Box>
    )
  },
  {
    field: 'collectorName',
    headerName: 'Cobrador',
    flex: 0.7,
    minWidth: 130,
    display: 'flex',
    align: 'center',
    headerAlign: 'center',
    renderCell: ({ row }) =>
      row.collectorName ? (
        <Typography noWrap variant='body2'>
          {row.collectorName}
        </Typography>
      ) : (
        <Typography variant='body2' sx={{ color: 'text.disabled' }}>
          Sin asignar
        </Typography>
      )
  },
  {
    field: 'status',
    headerName: 'Estado',
    flex: 0.8,
    minWidth: 160,
    display: 'flex',
    align: 'center',
    headerAlign: 'center',
    renderCell: ({ row }) => (
      <CustomChip
        rounded
        skin='light'
        size='small'
        color={VISIT_STATUS_META[row.status].color}
        icon={<Icon icon={VISIT_STATUS_META[row.status].icon} fontSize='0.95rem' />}
        label={VISIT_STATUS_META[row.status].label}
      />
    )
  },
  {
    field: 'actions',
    headerName: 'Acciones',
    width: 120,
    sortable: false,
    display: 'flex',
    align: 'center',
    headerAlign: 'center',
    renderCell: ({ row }) => (
      <Box sx={{ display: 'flex', gap: 0.5 }}>
        <Tooltip title='Gestionar visita'>
          <IconButton
            size='small'
            aria-label={`Gestionar la visita a ${row.businessName}`}
            onClick={event => {
              event.stopPropagation()
              onEdit(row)
            }}
          >
            <Icon icon='tabler:edit' />
          </IconButton>
        </Tooltip>
        {row.conversationId && (
          <Tooltip title='Ver la conversación'>
            <IconButton
              size='small'
              component={Link}
              href={visitChatLink(row.conversationId)}
              aria-label={`Ver la conversación con ${row.businessName}`}
              onClick={event => event.stopPropagation()}
            >
              <Icon icon='tabler:message-circle' />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    )
  }
]
