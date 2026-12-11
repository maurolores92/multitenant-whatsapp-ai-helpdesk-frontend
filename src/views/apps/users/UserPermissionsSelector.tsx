// ** MUI Imports
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Checkbox from '@mui/material/Checkbox'
import Typography from '@mui/material/Typography'
import FormControlLabel from '@mui/material/FormControlLabel'

// ** Config & Subcomponents
import { PERMISSIONS } from 'src/configs/permissions'
import { PERMISSION_MODULES, togglePermissionGroup } from './permissionModules'
import PermissionModuleCard from './PermissionModuleCard'

interface Props {
  permissions: string[]
  onChange: (nextPermissions: string[]) => void
  disabled?: boolean
}

const ADMIN_ITEMS = [
  { code: PERMISSIONS.MANAGE_USERS_ROLES, label: 'Administrar Usuarios y Permisos' },
  { code: PERMISSIONS.MANAGE_WHATSAPP_CONFIG, label: 'Configurar WhatsApp de sus módulos' },
  { code: PERMISSIONS.VIEW_AUDIT_LOGS, label: 'Ver Auditoría' }
]

/** Permisos personalizados de un usuario: uno por módulo y la administración general. */
const UserPermissionsSelector = ({ permissions, onChange, disabled = false }: Props) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
    <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
      Permisos detallados (personalizado por usuario)
    </Typography>

    {PERMISSION_MODULES.map(module => (
      <PermissionModuleCard
        key={module.key}
        module={module}
        permissions={permissions}
        onChange={onChange}
        disabled={disabled}
      />
    ))}

    <Paper variant='outlined' sx={{ p: 3, borderRadius: 1.5 }}>
      <Typography variant='body2' sx={{ fontWeight: 700, mb: 1 }}>
        Administración General
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', pl: 1 }}>
        {ADMIN_ITEMS.map(item => (
          <FormControlLabel
            key={item.code}
            control={
              <Checkbox
                size='small'
                disabled={disabled}
                checked={permissions.includes(item.code)}
                onChange={e => onChange(togglePermissionGroup(permissions, [item.code], e.target.checked))}
              />
            }
            label={<Typography variant='body2'>{item.label}</Typography>}
          />
        ))}
      </Box>
    </Paper>
  </Box>
)

export default UserPermissionsSelector
