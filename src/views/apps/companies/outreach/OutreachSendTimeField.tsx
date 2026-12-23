// ** MUI Imports
import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'

interface Props {
  index: number
  value: string
  error?: string
  canRemove: boolean
  onChange: (value: string) => void
  onRemove: () => void
}

/** Hora de un envío (hora argentina), en el encabezado de la tarjeta de su mensaje. */
const OutreachSendTimeField = ({ index, value, error, canRemove, onChange, onRemove }: Props) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
    <CustomTextField
      type='time'
      size='small'
      value={value}
      onChange={e => onChange(e.target.value)}
      error={Boolean(error)}
      helperText={error}
      slotProps={{ htmlInput: { 'aria-label': `Hora del envío ${index + 1}` } }}
      sx={{ width: 130 }}
    />
    {canRemove && (
      <Tooltip title='Quitar este envío diario'>
        <IconButton size='small' aria-label={`Quitar envío ${index + 1}`} onClick={onRemove}>
          <Icon icon='tabler:x' fontSize='1rem' />
        </IconButton>
      </Tooltip>
    )}
  </Box>
)

export default OutreachSendTimeField
