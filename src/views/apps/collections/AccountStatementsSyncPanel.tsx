// ** MUI Imports
import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import CircularProgress from '@mui/material/CircularProgress'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'
import brand from 'src/configs/brand'

// ** Hooks & Types
import AutoSyncSettingsForm from './AutoSyncSettingsForm'
import { useCollectionsSync } from './useCollectionsSync'
import { CompanySyncStatus } from './types'

const dateLabel = (value: string | null) => (value ? new Date(value).toLocaleString('es-AR') : 'Nunca')

const CompanyStatus = ({ status }: { status: CompanySyncStatus }) => {
  const failed = Boolean(status.lastError)
  const synced = Boolean(status.lastSuccessAt)

  return (
    <Box sx={{ p: 4, borderRadius: 1, border: theme => `1px solid ${theme.palette.divider}`, flex: '1 1 240px' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant='h6'>{status.company}</Typography>
        <CustomChip
          rounded
          skin='light'
          size='small'
          color={failed ? 'error' : synced ? 'success' : 'secondary'}
          label={failed ? 'Con error' : synced ? 'Sincronizado' : 'Sin sincronizar'}
        />
      </Box>
      <Typography variant='body2' sx={{ color: 'text.secondary' }}>
        Última sincronización correcta: {dateLabel(status.lastSuccessAt)}
      </Typography>
      <Typography variant='body2' sx={{ color: 'text.secondary' }}>
        Clientes con deuda: {status.accountsCount.toLocaleString('es-AR')}
      </Typography>
      {failed && (
        <Alert severity='error' sx={{ mt: 2 }}>
          {status.lastError} Se siguen mostrando los datos de la última sincronización correcta.
        </Alert>
      )}
    </Box>
  )
}

/**
 * Sincronización de estados de cuenta (Módulos > Cobranzas): trae del ERP los clientes con
 * deuda de HC y de BK, con sus facturas pendientes e ítems. Corre sola todos los días a la hora elegida;
 * acá se configura, se ve el estado de cada empresa y se puede sincronizar a mano. Solo lectura: no modifica el ERP.
 */
const AccountStatementsSyncPanel = ({ tenantId }: { tenantId: string }) => {
  const { companies, settings, running, isLoading, syncNow, saveSettings } = useCollectionsSync(tenantId)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <Typography variant='body2' sx={{ color: 'text.secondary' }}>
        Trae del {brand.erpName} los clientes con deuda de HC y de BK, con sus facturas pendientes y los ítems de cada
        una. Solo lectura: no modifica nada en el ERP.
      </Typography>
      <AutoSyncSettingsForm
        key={`${settings.autoSyncEnabled}-${settings.syncTime}`}
        settings={settings}
        onSave={saveSettings}
      />
      {isLoading && companies.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress size={28} />
        </Box>
      ) : (
        <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {companies.map(status => (
            <CompanyStatus key={status.company} status={status} />
          ))}
        </Box>
      )}
      <Box>
        <Button
          variant='contained'
          disabled={running}
          onClick={syncNow}
          startIcon={running ? <CircularProgress size={16} color='inherit' /> : <Icon icon='tabler:refresh' />}
        >
          {running ? 'Sincronizando…' : 'Sincronizar ahora'}
        </Button>
      </Box>
    </Box>
  )
}

export default AccountStatementsSyncPanel
