// ** MUI Imports
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomAvatar from 'src/@core/components/mui/avatar'

// ** Subcomponents & Types
import { TenantRef, WhatsAppAgentItem } from './types'
import { ModuleDialogAction } from './ModuleRowActions'
import { getModuleAreaMeta } from './moduleMeta'
import ModuleWhatsAppForm from './ModuleWhatsAppForm'
import TenantErpSyncTab from './TenantErpSyncTab'
import AccountingOutreachForm from './outreach/AccountingOutreachForm'
import AccountStatementsSyncPanel from 'src/views/apps/collections/AccountStatementsSyncPanel'
import brand from 'src/configs/brand'

interface Props {
  active: { action: ModuleDialogAction; module: WhatsAppAgentItem } | null
  tenant: TenantRef
  onClose: () => void
  onRefresh: () => Promise<void>
}

const ACTION_META: Record<ModuleDialogAction, { title: string; icon: string; color: 'success' | 'warning' | 'info' }> = {
  whatsapp: { title: 'Línea WhatsApp', icon: 'tabler:brand-whatsapp', color: 'success' },
  erp: { title: `Sincronización ${brand.erpName}`, icon: 'tabler:database-import', color: 'warning' },
  outreach: { title: 'Envíos programados', icon: 'tabler:calendar-time', color: 'info' },
  'account-statements': { title: 'Estados de cuenta', icon: 'tabler:file-dollar', color: 'warning' }
}

/** Diálogo de configuración de un módulo: línea de WhatsApp, sincronización ERP, envíos programados o estados de cuenta. */
const ModuleActionDialog = ({ active, tenant, onClose, onRefresh }: Props) => {
  if (!active) return null

  const { action, module } = active
  const meta = ACTION_META[action]

  return (
    <Dialog open onClose={onClose} maxWidth='md' fullWidth>
      <DialogTitle sx={{ pb: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
            <CustomAvatar skin='light' color={meta.color} variant='rounded' sx={{ width: 40, height: 40 }}>
              <Icon icon={meta.icon} />
            </CustomAvatar>
            <Box>
              <Typography variant='h5' sx={{ fontWeight: 700 }}>
                {meta.title}
              </Typography>
              <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                Módulo {getModuleAreaMeta(module.area).label} — {module.name}
              </Typography>
            </Box>
          </Box>
          <IconButton size='small' aria-label='Cerrar' onClick={onClose}>
            <Icon icon='tabler:x' />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ pt: '16px !important' }}>
        {action === 'whatsapp' && <ModuleWhatsAppForm module={module} onSaved={onRefresh} />}
        {action === 'erp' && <TenantErpSyncTab tenant={tenant} onRefresh={onRefresh} />}
        {action === 'outreach' && <AccountingOutreachForm agentId={module.id} />}
        {action === 'account-statements' && <AccountStatementsSyncPanel tenantId={tenant.id} />}
      </DialogContent>
      <DialogActions sx={{ p: 4 }}>
        <Button onClick={onClose} color='secondary' variant='tonal'>
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ModuleActionDialog
