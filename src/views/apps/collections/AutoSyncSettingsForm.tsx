// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Switch from '@mui/material/Switch'
import Typography from '@mui/material/Typography'
import FormControlLabel from '@mui/material/FormControlLabel'

// ** Custom Components
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Helpers & Types
import { describeAutoSync } from './useCollectionsSync'
import { CollectionsSyncSettings } from './types'

interface Props {
  settings: CollectionsSyncSettings
  onSave: (settings: CollectionsSyncSettings) => Promise<boolean>
}

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

/**
 * Interruptor y hora (argentina) de la sincronización automática diaria de estados de cuenta. Quien lo usa
 * le pasa una `key` con la configuración guardada para que el formulario se reinicie al cambiar.
 */
const AutoSyncSettingsForm = ({ settings, onSave }: Props) => {
  const [form, setForm] = useState(settings)
  const [saving, setSaving] = useState(false)

  const validTime = TIME_PATTERN.test(form.syncTime)
  const changed = form.autoSyncEnabled !== settings.autoSyncEnabled || form.syncTime !== settings.syncTime

  const handleSave = async () => {
    setSaving(true)
    await onSave(form)
    setSaving(false)
  }

  return (
    <Box sx={{ p: 4, borderRadius: 1, border: theme => `1px solid ${theme.palette.divider}` }}>
      <Typography variant='h6' sx={{ mb: 2 }}>
        Sincronización automática
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 4, flexWrap: 'wrap' }}>
        <FormControlLabel
          control={
            <Switch
              checked={form.autoSyncEnabled}
              onChange={e => setForm({ ...form, autoSyncEnabled: e.target.checked })}
            />
          }
          label='Sincronizar todos los días'
        />
        <CustomTextField
          type='time'
          size='small'
          label='Hora (Argentina)'
          value={form.syncTime}
          disabled={!form.autoSyncEnabled}
          onChange={e => setForm({ ...form, syncTime: e.target.value })}
          error={!validTime}
          helperText={validTime ? undefined : 'Elegí una hora válida'}
          sx={{ width: 160 }}
        />
        <Button variant='outlined' onClick={handleSave} disabled={saving || !changed || !validTime}>
          {saving ? 'Guardando…' : 'Guardar'}
        </Button>
      </Box>
      <Typography variant='body2' sx={{ color: 'text.secondary', mt: 2 }}>
        {describeAutoSync(settings)}
      </Typography>
    </Box>
  )
}

export default AutoSyncSettingsForm
