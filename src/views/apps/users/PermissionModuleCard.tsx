// ** MUI Imports
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Switch from '@mui/material/Switch'
import Divider from '@mui/material/Divider'
import Checkbox from '@mui/material/Checkbox'
import Typography from '@mui/material/Typography'
import FormControlLabel from '@mui/material/FormControlLabel'

// ** Config
import { PermissionModule, togglePermissionGroup } from './permissionModules'

interface Props {
  module: PermissionModule
  permissions: string[]
  onChange: (nextPermissions: string[]) => void
  disabled?: boolean
}

/** Tarjeta de permisos de un módulo: interruptor para todo el módulo y un casillero por sección. */
const PermissionModuleCard = ({ module, permissions, onChange, disabled = false }: Props) => {
  const hasAny = module.bundle.some(code => permissions.includes(code))

  const handleToggleItem = (codes: string[], checked: boolean) => {
    const withItem = togglePermissionGroup(permissions, codes, checked)
    if (checked) {
      onChange(togglePermissionGroup(withItem, module.baseCodes, true))

      return
    }
    const stillHasItem = module.items.some(item => item.codes.some(code => withItem.includes(code)))
    onChange(stillHasItem ? withItem : togglePermissionGroup(withItem, module.baseCodes, false))
  }

  return (
    <Paper variant='outlined' sx={{ p: 3, borderRadius: 1.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
        <Box>
          <Typography variant='body2' sx={{ fontWeight: 700 }}>
            {module.title}
          </Typography>
          <Typography variant='caption' sx={{ color: 'text.secondary' }}>
            {module.description}
          </Typography>
        </Box>
        <Switch
          color={module.color}
          disabled={disabled}
          checked={hasAny}
          slotProps={{ input: { 'aria-label': `Habilitar módulo ${module.title}` } }}
          onChange={e => onChange(togglePermissionGroup(permissions, module.bundle, e.target.checked))}
        />
      </Box>

      <Divider sx={{ my: 2 }} />

      <Box sx={{ display: 'flex', flexDirection: 'column', pl: 1 }}>
        {module.items.map(item => (
          <FormControlLabel
            key={item.label}
            control={
              <Checkbox
                size='small'
                disabled={disabled}
                checked={item.codes.some(code => permissions.includes(code))}
                onChange={e => handleToggleItem(item.codes, e.target.checked)}
              />
            }
            label={<Typography variant='body2'>{item.label}</Typography>}
          />
        ))}
      </Box>
    </Paper>
  )
}

export default PermissionModuleCard
