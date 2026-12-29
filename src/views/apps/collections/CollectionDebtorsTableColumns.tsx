// ** MUI Imports
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { GridColDef } from '@mui/x-data-grid'

// ** Custom Components
import CustomChip from 'src/@core/components/mui/chip'

// ** Helpers & Types
import { CollectionDebtor } from './types'
import { daysOverdueColor, formatAmount, formatDaysOverdue } from './debtorFormatters'

/** Columnas del listado de clientes con deuda. */
export const buildCollectionDebtorColumns = (): GridColDef<CollectionDebtor>[] => [
  {
    field: 'businessName',
    headerName: 'Razón social',
    flex: 1.6,
    minWidth: 220,
    renderCell: ({ row }) => (
      <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
        <Typography sx={{ fontWeight: 500 }} noWrap>
          {row.businessName}
        </Typography>
        {row.erpCustomerId && (
          <Typography variant='caption' sx={{ color: 'text.secondary' }}>
            ID {row.erpCustomerId}
          </Typography>
        )}
      </Box>
    )
  },
  {
    field: 'overdueAmount',
    headerName: 'Saldo vencido',
    flex: 0.8,
    minWidth: 140,
    renderCell: ({ row }) => formatAmount(row.overdueAmount)
  },
  {
    field: 'totalBalance',
    headerName: 'Saldo total',
    flex: 0.8,
    minWidth: 140,
    renderCell: ({ row }) => formatAmount(row.totalBalance)
  },
  {
    field: 'daysOverdue',
    headerName: 'Atraso',
    flex: 0.6,
    minWidth: 120,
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
    field: 'lastContactAt',
    headerName: 'Última gestión',
    flex: 0.8,
    minWidth: 140,
    renderCell: ({ row }) =>
      row.lastContactAt ? new Date(row.lastContactAt).toLocaleDateString('es-AR') : 'Sin gestiones'
  }
]
