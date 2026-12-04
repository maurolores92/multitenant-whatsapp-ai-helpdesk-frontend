// ** MUI Imports
import Box from '@mui/material/Box'
import Switch from '@mui/material/Switch'
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { GridColDef } from '@mui/x-data-grid'

// ** Custom Components
import Icon from 'src/@core/components/icon'

// ** Types
import { VipContactItem } from './types'

interface ColumnHandlers {
  onToggleStatus: (contact: VipContactItem) => void
  onEdit: (contact: VipContactItem) => void
  onDelete: (contact: VipContactItem) => void
}

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })

/** Columnas del listado de Clientes VIP. */
export const buildVipContactColumns = ({ onToggleStatus, onEdit, onDelete }: ColumnHandlers): GridColDef[] => [
  {
    flex: 0.3,
    minWidth: 200,
    field: 'name',
    display: 'flex',
    headerName: 'Nombre',
    renderCell: ({ row }: { row: VipContactItem }) => (
      <Typography noWrap variant='body2' sx={{ fontWeight: 600, ...(!row.isActive && { color: 'text.disabled' }) }}>
        {row.name}
      </Typography>
    )
  },
  { flex: 0.2, minWidth: 160, field: 'phone', headerName: 'Teléfono' },
  {
    flex: 0.15,
    minWidth: 130,
    field: 'createdAt',
    display: 'flex',
    headerName: 'Fecha de alta',
    headerAlign: 'center',
    align: 'center',
    renderCell: ({ row }: { row: VipContactItem }) => <Typography variant='body2'>{formatDate(row.createdAt)}</Typography>
  },
  {
    flex: 0.15,
    minWidth: 140,
    sortable: false,
    field: 'isActive',
    display: 'flex',
    headerAlign: 'center',
    align: 'center',
    headerName: 'Estado',
    renderCell: ({ row }: { row: VipContactItem }) => (
      <Tooltip title={row.isActive ? 'Desactivar: la IA volverá a responderle' : 'Activar: la IA dejará de responderle'}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Switch
            size='small'
            checked={row.isActive}
            onChange={() => onToggleStatus(row)}
            slotProps={{ input: { 'aria-label': `Estado de ${row.name}` } }}
          />
          <Typography variant='caption' sx={{ color: row.isActive ? 'success.main' : 'text.disabled' }}>
            {row.isActive ? 'Activo' : 'Inactivo'}
          </Typography>
        </Box>
      </Tooltip>
    )
  },
  {
    flex: 0.1,
    minWidth: 100,
    sortable: false,
    field: 'actions',
    display: 'flex',
    headerAlign: 'center',
    align: 'center',
    headerName: 'Acciones',
    renderCell: ({ row }: { row: VipContactItem }) => (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
        <Tooltip title='Editar'>
          <IconButton size='small' aria-label={`Editar a ${row.name}`} onClick={() => onEdit(row)}>
            <Icon icon='tabler:edit' fontSize='1.25rem' />
          </IconButton>
        </Tooltip>
        <Tooltip title='Eliminar'>
          <IconButton size='small' color='error' aria-label={`Eliminar a ${row.name}`} onClick={() => onDelete(row)}>
            <Icon icon='tabler:trash' fontSize='1.25rem' />
          </IconButton>
        </Tooltip>
      </Box>
    )
  }
]
