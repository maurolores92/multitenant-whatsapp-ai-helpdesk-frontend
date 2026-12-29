// ** MUI Imports
import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { GridColDef } from '@mui/x-data-grid'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'

// ** Helpers & Types
import { CollectionDebtor, CompanyDebt } from './types'
import { daysOverdueColor, formatAmount, formatDaysOverdue } from './debtorFormatters'

const CompanyBalance = ({ debt }: { debt: CompanyDebt | null }) =>
  debt ? (
    <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
      <Typography variant='body2' sx={{ fontWeight: 500 }}>
        {formatAmount(debt.balance)}
      </Typography>
      <Typography variant='caption' sx={{ color: 'text.secondary' }}>
        {debt.invoicesCount === 1 ? '1 factura' : `${debt.invoicesCount} facturas`}
      </Typography>
    </Box>
  ) : (
    <Typography variant='body2' sx={{ color: 'text.disabled' }}>
      —
    </Typography>
  )

/** Columnas del listado de clientes con deuda: lo de HC y lo de BK van por separado. */
export const buildCollectionDebtorColumns = (
  onOpen: (debtor: CollectionDebtor) => void
): GridColDef<CollectionDebtor>[] => [
  {
    field: 'businessName',
    headerName: 'Razón social',
    flex: 1.6,
    minWidth: 220,
    renderCell: ({ row }) => (
      <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%', minWidth: 0 }}>
        <Typography sx={{ fontWeight: 500 }} noWrap>
          {row.businessName}
        </Typography>
        <Typography variant='caption' sx={{ color: 'text.secondary' }} noWrap>
          ID {row.clientCode}
          {row.cuit ? ` · CUIT ${row.cuit}` : ''}
        </Typography>
      </Box>
    )
  },
  {
    field: 'hc',
    headerName: 'Saldo HC',
    flex: 0.8,
    minWidth: 130,
    sortComparator: (a?: CompanyDebt | null, b?: CompanyDebt | null) => (a?.balance ?? 0) - (b?.balance ?? 0),
    renderCell: ({ row }) => <CompanyBalance debt={row.hc} />
  },
  {
    field: 'bk',
    headerName: 'Saldo BK',
    flex: 0.8,
    minWidth: 130,
    sortComparator: (a?: CompanyDebt | null, b?: CompanyDebt | null) => (a?.balance ?? 0) - (b?.balance ?? 0),
    renderCell: ({ row }) => <CompanyBalance debt={row.bk} />
  },
  {
    field: 'totalBalance',
    headerName: 'Total',
    flex: 0.8,
    minWidth: 130,
    renderCell: ({ row }) => (
      <Typography variant='body2' sx={{ fontWeight: 600 }}>
        {formatAmount(row.totalBalance)}
      </Typography>
    )
  },
  {
    field: 'daysOverdue',
    headerName: 'Atraso',
    flex: 0.6,
    minWidth: 110,
    renderCell: ({ row }) => (
      <CustomChip
        rounded
        skin='light'
        size='small'
        color={daysOverdueColor(row.daysOverdue)}
        label={formatDaysOverdue(row.daysOverdue)}
      />
    )
  },
  {
    field: 'actions',
    headerName: '',
    width: 70,
    sortable: false,
    renderCell: ({ row }) => (
      <Tooltip title='Ver estado de cuenta'>
        <IconButton size='small' aria-label={`Ver estado de cuenta de ${row.businessName}`} onClick={() => onOpen(row)}>
          <Icon icon='tabler:file-invoice' />
        </IconButton>
      </Tooltip>
    )
  }
]
