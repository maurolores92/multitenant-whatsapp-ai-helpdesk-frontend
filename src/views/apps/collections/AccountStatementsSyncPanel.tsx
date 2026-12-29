// ** MUI Imports
import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'
import Typography from '@mui/material/Typography'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import brand from 'src/configs/brand'

/**
 * Sincronización de estados de cuenta (Módulos > Cobranzas). Traerá el saldo de cada cliente del ERP
 * una vez por día, como la sincronización de clientes y equipos. Todavía no está conectada:
 * falta el endpoint de estados de cuenta en el ERP.
 */
const AccountStatementsSyncPanel = () => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
    <Alert severity='info' icon={<Icon icon='tabler:plug-connected-x' />}>
      Pendiente de conexión con el {brand.erpName}. La sincronización de estados de cuenta se habilita cuando el ERP
      publique los saldos de los clientes.
    </Alert>
    <Box>
      <Typography variant='h6' sx={{ mb: 2 }}>
        Qué va a traer
      </Typography>
      <Typography variant='body2' component='ul' sx={{ color: 'text.secondary', pl: 5, m: 0 }}>
        <li>El saldo total y el saldo vencido de cada cliente del ERP (los mismos clientes que ya se sincronizan).</li>
        <li>Los comprobantes pendientes y cuántos días de atraso tiene el más antiguo.</li>
        <li>Una corrida automática por día y un botón para sincronizar a mano. Solo lectura: no modifica el ERP.</li>
      </Typography>
    </Box>
  </Box>
)

export default AccountStatementsSyncPanel
