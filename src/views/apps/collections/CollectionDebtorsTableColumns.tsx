// ** MUI Imports
import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { GridColDef } from '@mui/x-data-grid'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'
import CustomAvatar from 'src/@core/components/mui/avatar'
import { getInitials } from 'src/@core/utils/get-initials'

// ** Helpers & Types
import { CollectionCompany, CollectionDebtor, CompanyDebt } from './types'
import { COMPANY_COLORS, daysOverdueColor, formatAmount, formatDaysOverdue } from './debtorFormatters'

/** Saldo de una empresa: chip con su color (HC azul, BK amarillo) y la cantidad de facturas debajo. */
const CompanyBalance = ({ company, debt }: { company: CollectionCompany; debt: CompanyDebt | null }) =>
  debt ? (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
      <CustomChip
        rounded
        skin='light'
        size='small'
        color={COMPANY_COLORS[company]}
        label={formatAmount(debt.balance)}
        sx={{ fontWeight: 600 }}
      />
      <Typography variant='caption' sx={{ color: 'text.secondary' }}>
        {debt.invoicesCount === 1 ? '1 factura' : `${debt.invoicesCount} facturas`}
      </Typography>
    </Box>
  ) : (
    <Typography variant='body2' sx={{ color: 'text.disabled' }}>
      —
    </Typography>
  )

/** Dos letras para el avatar, ignorando palabras como "de" o "del" (Distribuidora del Sur → DS). */
const debtorInitials = (name: string) =>
  getInitials(
    name
      .split(/\s+/)
      .filter(word => /^[A-ZÁÉÍÓÚÑ0-9]/.test(word))
      .join(' ') || name
  ).slice(0, 2)

const byBalance = (a?: CompanyDebt | null, b?: CompanyDebt | null) => (a?.balance ?? 0) - (b?.balance ?? 0)

/** Columnas del listado de clientes con deuda: lo de HC y lo de BK van por separado. */
export const buildCollectionDebtorColumns = (
  onOpen: (debtor: CollectionDebtor) => void
): GridColDef<CollectionDebtor>[] => [
  {
    field: 'businessName',
    headerName: 'Razón social',
    flex: 1.6,
    minWidth: 260,
    display: 'flex',
    renderCell: ({ row }) => (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, minWidth: 0 }}>
        <CustomAvatar
          skin='light'
          color='primary'
          sx={{ width: 36, height: 36, fontSize: '0.875rem', fontWeight: 600 }}
        >
          {debtorInitials(row.businessName)}
        </CustomAvatar>
        <Box sx={{ overflow: 'hidden' }}>
          <Typography noWrap variant='body2' sx={{ fontWeight: 600, color: 'text.primary' }}>
            {row.businessName}
          </Typography>
          <Typography noWrap variant='caption' sx={{ color: 'text.secondary' }}>
            ID {row.clientCode}
            {row.cuit ? ` · CUIT ${row.cuit}` : ''}
          </Typography>
        </Box>
      </Box>
    )
  },
  {
    field: 'hc',
    headerName: 'Saldo HC',
    flex: 0.8,
    minWidth: 150,
    display: 'flex',
    align: 'center',
    headerAlign: 'center',
    sortComparator: byBalance,
    renderCell: ({ row }) => <CompanyBalance company='HC' debt={row.hc} />
  },
  {
    field: 'bk',
    headerName: 'Saldo BK',
    flex: 0.8,
    minWidth: 150,
    display: 'flex',
    align: 'center',
    headerAlign: 'center',
    sortComparator: byBalance,
    renderCell: ({ row }) => <CompanyBalance company='BK' debt={row.bk} />
  },
  {
    field: 'totalBalance',
    headerName: 'Total',
    flex: 0.8,
    minWidth: 140,
    display: 'flex',
    align: 'center',
    headerAlign: 'center',
    renderCell: ({ row }) => (
      <Typography variant='body1' sx={{ fontWeight: 700, color: 'text.primary' }}>
        {formatAmount(row.totalBalance)}
      </Typography>
    )
  },
  {
    field: 'daysOverdue',
    headerName: 'Atraso',
    flex: 0.6,
    minWidth: 120,
    display: 'flex',
    align: 'center',
    headerAlign: 'center',
    renderCell: ({ row }) => (
      <CustomChip
        rounded
        skin='light'
        size='small'
        color={daysOverdueColor(row.daysOverdue)}
        icon={<Icon icon='tabler:clock' fontSize='0.95rem' />}
        label={formatDaysOverdue(row.daysOverdue)}
      />
    )
  },
  {
    field: 'actions',
    headerName: 'Acciones',
    width: 120,
    sortable: false,
    display: 'flex',
    align: 'center',
    headerAlign: 'center',
    renderCell: ({ row }) => (
      <Tooltip title='Ver estado de cuenta'>
        <IconButton
          size='small'
          aria-label={`Ver estado de cuenta de ${row.businessName}`}
          onClick={event => {
            event.stopPropagation()
            onOpen(row)
          }}
        >
          <Icon icon='tabler:eye' />
        </IconButton>
      </Tooltip>
    )
  }
]
