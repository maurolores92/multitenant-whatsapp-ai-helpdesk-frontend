// ** React Imports
import { useMemo } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Alert from '@mui/material/Alert'
import CardHeader from '@mui/material/CardHeader'
import { DataGrid } from '@mui/x-data-grid'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Hooks & Subcomponents
import { useCollectionDebtors } from './useCollectionDebtors'
import { buildCollectionDebtorColumns } from './CollectionDebtorsTableColumns'

/**
 * Clientes con deuda (módulo Cobranzas): los mismos clientes del ERP, con el saldo que trae la
 * sincronización de estados de cuenta. Mientras no esté conectada, el listado queda vacío.
 */
const CollectionDebtorsView = () => {
  const { debtors, syncedAt, isLoading, search, setSearch } = useCollectionDebtors()
  const columns = useMemo(() => buildCollectionDebtorColumns(), [])

  return (
    <Card>
      <CardHeader
        title='Clientes con deuda'
        subheader={
          syncedAt
            ? `Estados de cuenta actualizados el ${new Date(syncedAt).toLocaleString('es-AR')}`
            : 'Clientes del ERP con saldo vencido'
        }
        action={
          <CustomTextField
            value={search}
            placeholder='Buscar por razón social o ID'
            onChange={e => setSearch(e.target.value)}
            slotProps={{ input: { startAdornment: <Icon icon='tabler:search' fontSize='1.125rem' /> } }}
            sx={{ minWidth: { sm: 280 } }}
          />
        }
      />
      {!syncedAt && !isLoading && (
        <Box sx={{ px: 6, pb: 4 }}>
          <Alert severity='info'>
            Todavía no hay estados de cuenta sincronizados. El listado se completa cuando se conecte la sincronización
            con el ERP (Módulos &gt; Cobranzas &gt; Sincronizar estados de cuenta).
          </Alert>
        </Box>
      )}
      <DataGrid
        autoHeight
        rowHeight={56}
        loading={isLoading}
        rows={debtors}
        getRowId={row => row.customerId}
        columns={columns}
        disableColumnMenu
        disableRowSelectionOnClick
        pageSizeOptions={[10, 25, 50]}
        initialState={{ pagination: { paginationModel: { page: 0, pageSize: 25 } } }}
        localeText={{ noRowsLabel: 'No hay clientes con deuda para mostrar' }}
      />
    </Card>
  )
}

export default CollectionDebtorsView
