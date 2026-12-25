// ** MUI Imports
import Box from '@mui/material/Box'
import MenuItem from '@mui/material/MenuItem'

// ** Custom Components
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Helpers
import { DashboardPeriod, DashboardPeriodKey, PERIOD_OPTIONS } from './period'

interface Props {
  value: DashboardPeriod
  onChange: (value: DashboardPeriod) => void
}

/** Período de los indicadores: este mes, mes anterior, últimos 30 días o un rango personalizado. */
const PeriodSelector = ({ value, onChange }: Props) => (
  <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
    <CustomTextField
      select
      size='small'
      value={value.period}
      onChange={e => onChange({ ...value, period: e.target.value as DashboardPeriodKey })}
      slotProps={{ htmlInput: { 'aria-label': 'Período' } }}
      sx={{ minWidth: 170 }}
    >
      {PERIOD_OPTIONS.map(option => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </CustomTextField>
    {value.period === 'custom' && (
      <>
        <CustomTextField
          type='date'
          size='small'
          value={value.from ?? ''}
          onChange={e => onChange({ ...value, from: e.target.value })}
          slotProps={{ htmlInput: { 'aria-label': 'Desde' } }}
        />
        <CustomTextField
          type='date'
          size='small'
          value={value.to ?? ''}
          onChange={e => onChange({ ...value, to: e.target.value })}
          slotProps={{ htmlInput: { 'aria-label': 'Hasta', min: value.from } }}
        />
      </>
    )}
  </Box>
)

export default PeriodSelector
