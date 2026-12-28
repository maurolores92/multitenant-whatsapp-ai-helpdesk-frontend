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
import CustomAvatar from 'src/@core/components/mui/avatar'
import { getInitials } from 'src/@core/utils/get-initials'

// ** Config & Types
import { getRoleMeta, getUserModuleBadges } from 'src/configs/userAccess'
import { UserItem } from './types'

interface ColumnHandlers {
  sessionUserId?: string
  onEdit: (user: UserItem) => void
  onChangePassword: (user: UserItem) => void
  onToggleStatus: (user: UserItem) => void
  onDelete: (user: UserItem) => void
}

/** Columnas del listado de usuarios: identidad, rol, módulos, estado y acciones. */
export const buildUserColumns = ({
  sessionUserId,
  onEdit,
  onChangePassword,
  onToggleStatus,
  onDelete
}: ColumnHandlers): GridColDef[] => [
  {
    flex: 0.28,
    minWidth: 250,
    field: 'name',
    display: 'flex',
    headerName: 'Usuario',
    renderCell: ({ row }: { row: UserItem }) => (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
        <CustomAvatar skin='light' color={getRoleMeta(row.role).color} sx={{ width: 36, height: 36, fontWeight: 600 }}>
          {getInitials(row.name)}
        </CustomAvatar>
        <Box sx={{ overflow: 'hidden' }}>
          <Typography noWrap variant='body2' sx={{ fontWeight: 600 }}>
            {row.name}{' '}
            {sessionUserId === row.id && (
              <Typography component='span' variant='caption' color='primary.main'>
                (Tú)
              </Typography>
            )}
          </Typography>
          <Typography noWrap variant='caption' sx={{ color: 'text.secondary' }}>
            {row.email}
          </Typography>
        </Box>
      </Box>
    )
  },
  {
    flex: 0.18,
    minWidth: 160,
    field: 'role',
    display: 'flex',
    headerName: 'Rol',
    renderCell: ({ row }: { row: UserItem }) => {
      const meta = getRoleMeta(row.role)
      const isSuperAdmin = row.role === 'SUPER_ADMIN'

      return (
        <Tooltip title={isSuperAdmin ? 'Rol global del sistema (no editable)' : 'Clic para editar rol y módulos'}>
          <CustomChip
            rounded
            skin='light'
            size='small'
            color={meta.color}
            icon={<Icon icon={meta.icon} fontSize='0.95rem' />}
            label={meta.label}
            onClick={isSuperAdmin ? undefined : () => onEdit(row)}
            sx={{ cursor: isSuperAdmin ? 'default' : 'pointer' }}
          />
        </Tooltip>
      )
    }
  },
  {
    flex: 0.24,
    minWidth: 210,
    sortable: false,
    field: 'areas',
    display: 'flex',
    headerName: 'Módulos',
    renderCell: ({ row }: { row: UserItem }) => (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        {getUserModuleBadges(row.role, row.areas).map(badge => (
          <CustomChip key={badge.label} rounded skin='light' size='small' color={badge.color} label={badge.label} />
        ))}
      </Box>
    )
  },
  {
    flex: 0.14,
    minWidth: 110,
    field: 'isActive',
    display: 'flex',
    headerName: 'Estado',
    renderCell: ({ row }: { row: UserItem }) => (
      <CustomChip
        rounded
        skin='light'
        size='small'
        label={row.isActive ? 'Activo' : 'Inactivo'}
        color={row.isActive ? 'success' : 'secondary'}
      />
    )
  },
  {
    flex: 0.16,
    minWidth: 130,
    field: 'createdAt',
    display: 'flex',
    headerName: 'Fecha Alta',
    renderCell: ({ row }: { row: UserItem }) => (
      <Typography variant='body2' sx={{ color: 'text.secondary' }}>
        {new Date(row.createdAt).toLocaleDateString('es-AR')}
      </Typography>
    )
  },
  {
    flex: 0.18,
    minWidth: 160,
    sortable: false,
    field: 'actions',
    display: 'flex',
    headerName: 'Acciones',
    renderCell: ({ row }: { row: UserItem }) => {
      const isMe = sessionUserId === row.id

      // No se puede eliminar la propia cuenta ni al superadministrador de la plataforma
      const canDelete = !isMe && row.role !== 'SUPER_ADMIN'

      return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title='Cambiar Contraseña'>
            <IconButton size='small' color='info' aria-label='Cambiar contraseña' onClick={() => onChangePassword(row)}>
              <Icon icon='tabler:key' fontSize='1.125rem' />
            </IconButton>
          </Tooltip>
          <Tooltip title='Editar Usuario'>
            <IconButton size='small' color='primary' aria-label='Editar usuario' onClick={() => onEdit(row)}>
              <Icon icon='tabler:edit' fontSize='1.125rem' />
            </IconButton>
          </Tooltip>
          <Tooltip title={isMe ? 'No puedes inactivar tu cuenta' : row.isActive ? 'Inactivar' : 'Activar'}>
            <span>
              <Switch
                size='small'
                color='success'
                checked={row.isActive}
                disabled={isMe}
                onChange={() => onToggleStatus(row)}
              />
            </span>
          </Tooltip>
          {canDelete && (
            <Tooltip title='Eliminar usuario'>
              <IconButton
                size='small'
                color='error'
                aria-label={`Eliminar a ${row.name}`}
                onClick={() => onDelete(row)}
              >
                <Icon icon='tabler:trash' fontSize='1.125rem' />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      )
    }
  }
]
