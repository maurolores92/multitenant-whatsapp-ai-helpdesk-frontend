// ** MUI Imports
import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { GridColDef } from '@mui/x-data-grid'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'

// ** Subcomponents & Types
import AccountingClientSendStatusCell from './AccountingClientSendStatusCell'
import { AccountingClientItem } from './types'

interface ColumnHandlers {
  onToggleStatus: (client: AccountingClientItem) => void
  onToggleOptOut: (client: AccountingClientItem) => void
  onResetReply: (client: AccountingClientItem) => void
  onEdit: (client: AccountingClientItem) => void
  onDelete: (client: AccountingClientItem) => void
}

const formatDateTime = (value?: string | null) =>
  value
    ? new Date(value).toLocaleString('es-AR', {
        timeZone: 'America/Argentina/Buenos_Aires',
        hourCycle: 'h23',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : '—'

const DateCell = ({ value }: { value?: string | null }) => (
  <Typography variant='body2' sx={{ color: value ? 'text.primary' : 'text.disabled' }}>
    {formatDateTime(value)}
  </Typography>
)

/** Columnas del listado de Clientes Contadores. */
export const buildAccountingClientColumns = ({
  onToggleStatus,
  onToggleOptOut,
  onResetReply,
  onEdit,
  onDelete
}: ColumnHandlers): GridColDef[] => [
  {
    flex: 0.22,
    minWidth: 200,
    field: 'name',
    display: 'flex',
    headerName: 'Cliente',
    renderCell: ({ row }: { row: AccountingClientItem }) => (
      <Typography
        noWrap
        variant='body2'
        sx={{ fontWeight: 600, ...((!row.isActive || row.optedOutAt) && { color: 'text.disabled' }) }}
      >
        {row.name}
      </Typography>
    )
  },
  { flex: 0.15, minWidth: 150, field: 'phone', headerName: 'Teléfono' },
  { flex: 0.1, minWidth: 110, field: 'aiMessageCount', headerName: 'Mensajes IA', headerAlign: 'center', align: 'center', },
  { flex: 0.1, minWidth: 120, field: 'unansweredCount', headerName: 'Sin respuesta', headerAlign: 'center', align: 'center', },
  {
    flex: 0.15,
    minWidth: 160,
    field: 'lastAiMessageAt',
    display: 'flex',
    headerAlign: 'center',
    align: 'center',
    headerName: 'Último mensaje IA',
    renderCell: ({ row }: { row: AccountingClientItem }) => <DateCell value={row.lastAiMessageAt} />
  },
  {
    flex: 0.15,
    minWidth: 160,
    field: 'lastReplyAt',
    display: 'flex',
    headerAlign: 'center',
    align: 'center',
    headerName: 'Última respuesta',
    renderCell: ({ row }: { row: AccountingClientItem }) => <DateCell value={row.lastReplyAt} />
  },
  {
    flex: 0.09,
    minWidth: 110,
    field: 'hasReplied',
    display: 'flex',
    headerAlign: 'center',
    align: 'center',
    headerName: 'Respondió',
    renderCell: ({ row }: { row: AccountingClientItem }) =>
      row.hasReplied ? (
        <Tooltip title='Marcar como No para que vuelva a recibir los mensajes de este mes'>
          <CustomChip
            rounded
            size='small'
            skin='light'
            color='success'
            label='Sí'
            onClick={() => onResetReply(row)}
          />
        </Tooltip>
      ) : (
        <CustomChip rounded size='small' skin='light' color='secondary' label='No' />
      )
  },
  {
    flex: 0.09,
    minWidth: 130,
    sortable: false,
    field: 'isActive',
    display: 'flex',
    headerAlign: 'center',
    align: 'center',
    headerName: 'Envíos',
    renderCell: ({ row }: { row: AccountingClientItem }) => (
      <AccountingClientSendStatusCell client={row} onToggleStatus={onToggleStatus} />
    )
  },
  {
    flex: 0.1,
    minWidth: 130,
    sortable: false,
    field: 'actions',
    display: 'flex',
    headerAlign: 'center',
    align: 'center',
    headerName: 'Acciones',
    renderCell: ({ row }: { row: AccountingClientItem }) => (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
        <Tooltip title={row.optedOutAt ? 'Dar de alta' : 'Dar de baja (el cliente pidió no recibir mensajes)'}>
          <IconButton size='small' onClick={() => onToggleOptOut(row)}>
            <Icon icon={row.optedOutAt ? 'tabler:bell-check' : 'tabler:bell-off'} fontSize='1.25rem' />
          </IconButton>
        </Tooltip>
        <Tooltip title='Editar'>
          <IconButton size='small' onClick={() => onEdit(row)}>
            <Icon icon='tabler:edit' fontSize='1.25rem' />
          </IconButton>
        </Tooltip>
        <Tooltip title='Eliminar'>
          <IconButton size='small' color='error' onClick={() => onDelete(row)}>
            <Icon icon='tabler:trash' fontSize='1.25rem' />
          </IconButton>
        </Tooltip>
      </Box>
    )
  }
]
