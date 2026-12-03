// ** MUI Imports
import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'

// ** Custom Components
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Config
import { ASSIGNABLE_ROLES, AssignableRole } from 'src/configs/userAccess'

interface Props {
  role: AssignableRole
  onChange: (role: AssignableRole) => void
  disabled?: boolean
}

/** Rol del usuario. Los módulos del operador se habilitan en "Permisos detallados". */
const UserRoleField = ({ role, onChange, disabled = false }: Props) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
    <CustomTextField
      select
      fullWidth
      required
      label='Rol'
      value={role}
      disabled={disabled}
      onChange={e => onChange(e.target.value as AssignableRole)}
    >
      {ASSIGNABLE_ROLES.map(item => (
        <MenuItem key={item.value} value={item.value}>
          {item.label} — {item.description}
        </MenuItem>
      ))}
    </CustomTextField>
    <Alert severity='info' sx={{ py: 1 }}>
      <Typography variant='caption'>
        {role === 'ADMIN'
          ? 'El administrador accede a todos los módulos.'
          : 'El operador solo verá los módulos que habilites abajo, en Permisos detallados.'}
      </Typography>
    </Alert>
  </Box>
)

export default UserRoleField
