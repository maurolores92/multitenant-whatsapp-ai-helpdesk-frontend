// ** MUI Imports
import Box from '@mui/material/Box'
import Switch from '@mui/material/Switch'
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { GridColDef } from '@mui/x-data-grid'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'

// ** Types
import { AccountingClientItem } from './types'

interface ColumnHandlers {
  onToggleStatus: (client: AccountingClientItem) => void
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
export const buildAccountingClientColumns = ({ onToggleStatus, onEdit, onDelete }: ColumnHandlers): GridColDef[] => [
  {
    flex: 0.22,
    minWidth: 200,
    field: 'name',
    display: 'flex',
    headerName: 'Cliente',
    renderCell: ({ row }: { row: AccountingClientItem }) => (
      <Typography noWrap variant='body2' sx={{ fontWeight: 600, ...(!row.isActive && { color: 'text.disabled' }) }}>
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
    renderCell: ({ row }: { row: AccountingClientItem }) => (
      <CustomChip
        rounded
        size='small'
        skin='light'
        color={row.hasReplied ? 'success' : 'secondary'}
        label={row.hasReplied ? 'Sí' : 'No'}
      />
    )
  },
  {
    flex: 0.09,
    minWidth: 120,
    sortable: false,
    field: 'isActive',
    display: 'flex',
    headerAlign: 'center',
    align: 'center',
    headerName: 'Envíos',
    renderCell: ({ row }: { row: AccountingClientItem }) => (
      <Tooltip title={row.isActive ? 'Desactivar: la IA no le escribirá' : 'Habilitar envíos'}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Switch size='small' checked={row.isActive} onChange={() => onToggleStatus(row)} />
          <Typography variant='caption' sx={{ color: row.isActive ? 'success.main' : 'text.disabled' }}>
            {row.isActive ? 'Activo' : 'Inactivo'}
          </Typography>
        </Box>
      </Tooltip>
    )
  },
  {
    flex: 0.08,
    minWidth: 100,
    sortable: false,
    field: 'actions',
    display: 'flex',
    headerAlign: 'center',
    align: 'center',
    headerName: 'Acciones',
    renderCell: ({ row }: { row: AccountingClientItem }) => (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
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
