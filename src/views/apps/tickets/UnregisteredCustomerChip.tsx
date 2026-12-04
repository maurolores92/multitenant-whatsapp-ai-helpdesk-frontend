// ** MUI Imports
import Tooltip from '@mui/material/Tooltip'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'

/** Cliente sin código del ERP (TyM): se da de alta en el ERP y llega con la importación mensual. */
const UnregisteredCustomerChip = () => (
  <Tooltip title='El cliente no está en el ERP. Sus datos los informó por WhatsApp.'>
    <CustomChip
      rounded
      skin='light'
      size='small'
      color='warning'
      icon={<Icon icon='tabler:user-question' fontSize='0.8rem' />}
      label='Cliente No Registrado'
      sx={{ height: 20, fontSize: '0.68rem' }}
    />
  </Tooltip>
)

export default UnregisteredCustomerChip
