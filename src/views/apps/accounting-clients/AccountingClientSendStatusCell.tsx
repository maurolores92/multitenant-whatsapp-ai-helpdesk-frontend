// ** MUI Imports
import Box from '@mui/material/Box'
import Switch from '@mui/material/Switch'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

// ** Custom Components
import CustomChip from 'src/@core/components/mui/chip'

// ** Types
import { AccountingClientItem } from './types'

interface Props {
  client: AccountingClientItem
  onToggleStatus: (client: AccountingClientItem) => void
}

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires' })

/**
 * Estado de envíos del cliente: "Dado de baja" (lo pidió el cliente, no se reactiva con el switch)
 * o el switch Activo / Inactivo (pausa decidida por la empresa).
 */
const AccountingClientSendStatusCell = ({ client, onToggleStatus }: Props) => {
  if (client.optedOutAt) {
    const origin = client.optOutOrigin === 'WHATSAPP' ? 'Respondió BAJA por WhatsApp' : 'Cargada desde el panel'

    return (
      <Tooltip title={`${origin} el ${formatDate(client.optedOutAt)}`}>
        <span>
          <CustomChip rounded size='small' skin='light' color='error' label='Dado de baja' />
        </span>
      </Tooltip>
    )
  }

  return (
    <Tooltip title={client.isActive ? 'Desactivar: no recibirá los recordatorios' : 'Habilitar envíos'}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Switch size='small' checked={client.isActive} onChange={() => onToggleStatus(client)} />
        <Typography variant='caption' sx={{ color: client.isActive ? 'success.main' : 'text.disabled' }}>
          {client.isActive ? 'Activo' : 'Inactivo'}
        </Typography>
      </Box>
    </Tooltip>
  )
}

export default AccountingClientSendStatusCell
