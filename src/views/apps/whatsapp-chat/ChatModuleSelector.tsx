// ** MUI Imports
import Box from '@mui/material/Box'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Helpers & Types
import { getModuleAreaMeta } from 'src/views/apps/companies/moduleMeta'
import { ChatModuleLine } from './useChatModules'

interface Props {
  modules: ChatModuleLine[]
  selectedModule: ChatModuleLine | null
  isLocked: boolean
  isLoading: boolean
  onSelect: (id: string) => void
}

const STATUS_META: Record<string, { label: string; color: 'success' | 'secondary' }> = {
  CONNECTED: { label: 'Conectado', color: 'success' }
}

const ModuleLineLabel = ({ module }: { module: ChatModuleLine }) => {
  const status = STATUS_META[module.whatsappStatus] || { label: 'Sin conectar', color: 'secondary' as const }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
      <Icon icon='tabler:brand-whatsapp' fontSize='1.25rem' />
      <Box sx={{ minWidth: 0, flexGrow: 1 }}>
        <Typography noWrap variant='body2' sx={{ fontWeight: 600 }}>
          {getModuleAreaMeta(module.area).label}
        </Typography>
        <Typography noWrap variant='caption' sx={{ color: 'text.secondary', display: 'block' }}>
          {module.whatsappPhone || 'Sin número asignado'}
        </Typography>
      </Box>
      <CustomChip rounded skin='light' size='small' color={status.color} label={status.label} />
    </Box>
  )
}

/**
 * Selector de línea de WhatsApp (módulo) del chat. Con un único módulo se muestra fijo.
 */
const ChatModuleSelector = ({ modules, selectedModule, isLocked, isLoading, onSelect }: Props) => {
  if (isLoading) return null

  if (!selectedModule) {
    return (
      <Typography variant='body2' sx={{ color: 'text.secondary' }}>
        No tenés módulos de WhatsApp habilitados.
      </Typography>
    )
  }

  if (isLocked) {
    return (
      <Box sx={{ px: 3, py: 2, borderRadius: 1, border: theme => `1px solid ${theme.palette.divider}` }}>
        <ModuleLineLabel module={selectedModule} />
      </Box>
    )
  }

  return (
    <CustomTextField
      select
      fullWidth
      label='Línea de WhatsApp'
      value={selectedModule.id}
      onChange={e => onSelect(e.target.value)}
      slotProps={{ select: { renderValue: () => <ModuleLineLabel module={selectedModule} /> } }}
    >
      {modules.map(module => (
        <MenuItem key={module.id} value={module.id}>
          <ModuleLineLabel module={module} />
        </MenuItem>
      ))}
    </CustomTextField>
  )
}

export default ChatModuleSelector
