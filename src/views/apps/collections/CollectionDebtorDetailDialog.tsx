// ** MUI Imports
import Box from '@mui/material/Box'
import Dialog from '@mui/material/Dialog'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import CircularProgress from '@mui/material/CircularProgress'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'

// ** Hooks, Subcomponents & Helpers
import { useCollectionDebtorDetail } from './useCollectionDebtorDetail'
import DebtorInvoicesTable from './DebtorInvoicesTable'
import { DebtorCompanyDetail } from './types'
import { COMPANY_COLORS, daysOverdueColor, formatDaysOverdue, formatExactAmount } from './debtorFormatters'

const CompanySection = ({ company }: { company: DebtorCompanyDetail }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
      <CustomChip
        rounded
        skin='light'
        color={COMPANY_COLORS[company.company]}
        icon={
          <Icon icon={company.company === 'HC' ? 'tabler:building' : 'tabler:building-warehouse'} fontSize='1rem' />
        }
        label={company.company}
        sx={{ fontWeight: 600 }}
      />
      <Typography variant='body2' sx={{ color: 'text.secondary' }}>
        Saldo en cuenta corriente: <strong>{formatExactAmount(company.balance)}</strong>
      </Typography>
      <CustomChip
        rounded
        skin='light'
        size='small'
        color={daysOverdueColor(company.daysOverdue)}
        label={formatDaysOverdue(company.daysOverdue)}
      />
      <Typography variant='caption' sx={{ color: 'text.disabled', ml: 'auto' }}>
        Actualizado el {new Date(company.syncedAt).toLocaleString('es-AR')}
      </Typography>
    </Box>
    <DebtorInvoicesTable invoices={company.invoices} />
  </Box>
)

interface Props {
  clientCode: string | null
  onClose: () => void
}

/** Estado de cuenta de un cliente: facturas pendientes con sus ítems, separadas por empresa (HC y BK). */
const CollectionDebtorDetailDialog = ({ clientCode, onClose }: Props) => {
  const { detail, isLoading } = useCollectionDebtorDetail(clientCode)

  return (
    <Dialog open={clientCode !== null} onClose={onClose} maxWidth='lg' fullWidth>
      <DialogTitle sx={{ pb: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 4 }}>
          <Box>
            <Typography variant='h5' sx={{ fontWeight: 700 }}>
              {detail?.businessName ?? 'Estado de cuenta'}
            </Typography>
            {detail && (
              <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                ID {detail.clientCode}
                {detail.cuit ? ` · CUIT ${detail.cuit}` : ''} · Deuda total {formatExactAmount(detail.totalBalance)}
              </Typography>
            )}
            {detail?.address && (
              <Typography
                variant='body2'
                sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 1 }}
              >
                <Icon icon='tabler:map-pin' fontSize='1rem' />
                {detail.address}
              </Typography>
            )}
          </Box>
          <IconButton size='small' aria-label='Cerrar' onClick={onClose}>
            <Icon icon='tabler:x' />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        {!detail ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            {isLoading ? (
              <CircularProgress size={28} />
            ) : (
              <Typography sx={{ color: 'text.secondary' }}>No se pudo cargar el estado de cuenta.</Typography>
            )}
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {detail.companies.map((company, index) => (
              <Box key={company.company} sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {index > 0 && <Divider />}
                <CompanySection company={company} />
              </Box>
            ))}
          </Box>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default CollectionDebtorDetailDialog
