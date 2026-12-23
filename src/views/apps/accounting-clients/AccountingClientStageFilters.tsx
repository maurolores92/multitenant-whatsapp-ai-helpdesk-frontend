// ** MUI Imports
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'

// ** Custom Components
import Icon from 'src/@core/components/icon'

// ** Types
import { AccountingClientsSummary, StageFilter } from './types'

interface Props {
  value: StageFilter
  summary: AccountingClientsSummary
  onChange: (value: StageFilter) => void
}

interface StageOption {
  value: StageFilter
  label: string
  icon: string
  color: 'primary' | 'warning' | 'info' | 'success'
  count?: (summary: AccountingClientsSummary) => number
}

const STAGE_OPTIONS: StageOption[] = [
  { value: 'ALL', label: 'Todos', icon: 'tabler:list', color: 'primary' },
  { value: 'missing', label: 'Faltan', icon: 'tabler:clock-filled', color: 'warning', count: s => s.missing },
  { value: 'media', label: 'Por revisar', icon: 'tabler:eye-check', color: 'info', count: s => s.media },
  {
    value: 'no_data',
    label: 'Respondieron sin dato',
    icon: 'tabler:message-circle-filled',
    color: 'warning',
    count: s => s.noData
  },
  { value: 'done', label: 'Listos', icon: 'tabler:circle-check-filled', color: 'success', count: s => s.done }
]

/** Filtros rápidos del mes con sus totales: qué falta y qué hay que revisar (fotos y contadores dudosos). */
const AccountingClientStageFilters = ({ value, summary, onChange }: Props) => (
  <Box role='group' aria-label='Filtrar por estado del mes' sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
    {STAGE_OPTIONS.map(option => {
      const isSelected = option.value === value

      return (
        <Chip
          key={option.value}
          clickable
          color={option.color}
          variant={isSelected ? 'filled' : 'outlined'}
          aria-pressed={isSelected}
          icon={<Icon icon={option.icon} fontSize='1rem' />}
          label={option.count ? `${option.label} (${option.count(summary)})` : option.label}
          onClick={() => onChange(option.value)}
        />
      )
    })}
  </Box>
)

export default AccountingClientStageFilters
