// ** MUI Imports
import Tooltip from '@mui/material/Tooltip'

// ** Custom Components
import CustomChip from 'src/@core/components/mui/chip'
import Icon from 'src/@core/components/icon'

// ** Helpers
import { Change } from './period'

interface Props {
  change: Change
  comparison: string

  /** Para métricas donde bajar es bueno (ej. pendientes) */
  lowerIsBetter?: boolean
}

const ICON = { up: 'tabler:trending-up', down: 'tabler:trending-down', flat: 'tabler:minus' }

/** Variación contra el período anterior: "▲ 12%" en verde si mejora, rojo si empeora. */
const ChangeBadge = ({ change, comparison, lowerIsBetter = false }: Props) => {
  const isGood = change.direction === 'flat' ? null : (change.direction === 'up') !== lowerIsBetter
  const label =
    change.percent === null ? 'Nuevo' : `${change.percent > 0 ? '+' : ''}${change.percent}%`

  return (
    <Tooltip title={comparison}>
      <CustomChip
        rounded
        size='small'
        skin='light'
        color={isGood === null ? 'secondary' : isGood ? 'success' : 'error'}
        icon={<Icon icon={ICON[change.direction]} fontSize='1rem' />}
        label={label}
      />
    </Tooltip>
  )
}

export default ChangeBadge
