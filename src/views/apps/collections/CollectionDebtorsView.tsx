// ** React Imports
import { useMemo, useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Alert from '@mui/material/Alert'
import CardHeader from '@mui/material/CardHeader'
import Typography from '@mui/material/Typography'
import { DataGrid } from '@mui/x-data-grid'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Hooks & Subcomponents
import { useCollectionDebtors } from './useCollectionDebtors'
import { buildCollectionDebtorColumns } from './CollectionDebtorsTableColumns'
import CollectionDebtorDetailDialog from './CollectionDebtorDetailDialog'
import { formatAmount } from './debtorFormatters'

const syncedLabel = (value: string | null) => (value ? new Date(value).toLocaleString('es-AR') : 'sin sincronizar')

const TotalBox = ({ label, value }: { label: string; value: number }) => (
  <Box sx={{ px: 4, py: 2.5, borderRadius: 1, border: theme => `1px solid ${theme.palette.divider}`, minWidth: 150 }}>
    <Typography variant='caption' sx={{ color: 'text.secondary' }}>
      {label}
    </Typography>
    <Typography variant='h6'>{formatAmount(value)}</Typography>
  </Box>
)

/**
 * Clientes con deuda (módulo Cobranzas): los clientes del ERP con saldo en HC y/o BK, con lo de cada
 * empresa por separado. Los datos son la copia diaria de los estados de cuenta (solo lectura).
 */
const CollectionDebtorsView = () => {
  const { debtors, totals, syncedAt, isLoading, search, setSearch } = useCollectionDebtors()
  const [openCode, setOpenCode] = useState<string | null>(null)
  const columns = useMemo(() => buildCollectionDebtorColumns(debtor => setOpenCode(debtor.clientCode)), [])
  const neverSynced = !syncedAt.hc && !syncedAt.bk

  return (
    <Card>
      <CardHeader
        title='Clientes con deuda'
        subheader={`Estados de cuenta — HC: ${syncedLabel(syncedAt.hc)} · BK: ${syncedLabel(syncedAt.bk)}`}
        action={
          <CustomTextField
            value={search}
            placeholder='Buscar por razón social, ID o CUIT'
            onChange={e => setSearch(e.target.value)}
            slotProps={{ input: { startAdornment: <Icon icon='tabler:search' fontSize='1.125rem' /> } }}
            sx={{ minWidth: { sm: 280 } }}
          />
        }
      />
      {neverSynced && !isLoading ? (
        <Box sx={{ px: 6, pb: 4 }}>
          <Alert severity='info'>
            Todavía no hay estados de cuenta sincronizados. Se sincronizan solos todas las noches, o a mano desde
            Módulos &gt; Cobranzas &gt; Estados de cuenta.
          </Alert>
        </Box>
      ) : (
        <Box sx={{ px: 6, pb: 4, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          <TotalBox label='Deuda HC' value={totals.hc} />
          <TotalBox label='Deuda BK' value={totals.bk} />
          <TotalBox label='Deuda total' value={totals.total} />
        </Box>
      )}
      <DataGrid
        autoHeight
        rowHeight={60}
        loading={isLoading}
        rows={debtors}
        getRowId={row => row.clientCode}
        columns={columns}
        disableColumnMenu
        disableRowSelectionOnClick
        onRowDoubleClick={({ row }) => setOpenCode(row.clientCode)}
        pageSizeOptions={[10, 25, 50]}
        initialState={{ pagination: { paginationModel: { page: 0, pageSize: 25 } } }}
        localeText={{ noRowsLabel: 'No hay clientes con deuda para mostrar' }}
      />
      <CollectionDebtorDetailDialog clientCode={openCode} onClose={() => setOpenCode(null)} />
    </Card>
  )
}

export default CollectionDebtorsView
