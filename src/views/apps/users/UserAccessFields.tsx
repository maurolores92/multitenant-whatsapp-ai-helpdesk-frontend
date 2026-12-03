// ** MUI Imports
import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'
import Paper from '@mui/material/Paper'
import Checkbox from '@mui/material/Checkbox'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import FormHelperText from '@mui/material/FormHelperText'
import FormControlLabel from '@mui/material/FormControlLabel'

// ** Custom Components
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Config
import { ASSIGNABLE_AREAS, ASSIGNABLE_ROLES, AssignableRole } from 'src/configs/userAccess'

export interface UserAccessValue {
  role: AssignableRole
  areas: string[]
}

interface Props {
  value: UserAccessValue
  onChange: (next: UserAccessValue) => void
  disabled?: boolean
}

/**
 * Selección de rol y módulos de un usuario.
 * El administrador accede a todos los módulos; el operador, a los que se marquen (mínimo uno).
 */
const UserAccessFields = ({ value, onChange, disabled = false }: Props) => {
  const isOperator = value.role === 'OPERATOR'
  const hasNoAreas = isOperator && value.areas.length === 0

  const toggleArea = (area: string) => {
    const areas = value.areas.includes(area) ? value.areas.filter(a => a !== area) : [...value.areas, area]
    onChange({ ...value, areas })
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <CustomTextField
        select
        fullWidth
        required
        label='Rol'
        value={value.role}
        disabled={disabled}
        onChange={e => onChange({ ...value, role: e.target.value as AssignableRole })}
      >
        {ASSIGNABLE_ROLES.map(role => (
          <MenuItem key={role.value} value={role.value}>
            {role.label} — {role.description}
          </MenuItem>
        ))}
      </CustomTextField>

      {isOperator ? (
        <Paper variant='outlined' sx={{ p: 3, borderRadius: 1.5 }} role='group' aria-labelledby='user-modules-title'>
          <Typography id='user-modules-title' variant='body2' sx={{ fontWeight: 700 }}>
            Módulos asignados
          </Typography>
          <Typography variant='caption' sx={{ color: 'text.secondary' }}>
            El operador solo verá los chats y la información de estos módulos.
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', mt: 1 }}>
            {ASSIGNABLE_AREAS.map(area => (
              <FormControlLabel
                key={area.value}
                control={
                  <Checkbox
                    size='small'
                    disabled={disabled}
                    checked={value.areas.includes(area.value)}
                    onChange={() => toggleArea(area.value)}
                  />
                }
                label={
                  <Typography variant='body2'>
                    {area.label}{' '}
                    <Typography component='span' variant='caption' sx={{ color: 'text.secondary' }}>
                      ({area.description})
                    </Typography>
                  </Typography>
                }
              />
            ))}
          </Box>
          {hasNoAreas && <FormHelperText error>Seleccioná al menos un módulo.</FormHelperText>}
        </Paper>
      ) : (
        <Alert severity='info' sx={{ py: 1 }}>
          <Typography variant='caption'>El administrador accede a todos los módulos.</Typography>
        </Alert>
      )}
    </Box>
  )
}

/** Un operador necesita al menos un módulo. */
export const isUserAccessValid = (value: UserAccessValue) => value.role !== 'OPERATOR' || value.areas.length > 0

/** Normaliza rol y módulos que llegan del backend (roles anteriores se muestran como Operador). */
export const toUserAccessValue = (role?: string, areas?: string[]): UserAccessValue => ({
  role: role === 'ADMIN' ? 'ADMIN' : 'OPERATOR',
  areas: role === 'ADMIN' ? [] : areas ?? []
})

export default UserAccessFields
