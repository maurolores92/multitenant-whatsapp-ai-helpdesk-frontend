// ** React Imports
import { useMemo, useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Alert from '@mui/material/Alert'
import Divider from '@mui/material/Divider'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import InputAdornment from '@mui/material/InputAdornment'
import { DataGrid } from '@mui/x-data-grid'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Hooks & Subcomponents
import { useCollectionDebtors } from './useCollectionDebtors'
import { buildCollectionDebtorColumns } from './CollectionDebtorsTableColumns'
import CollectionDebtorsStatsCards from './CollectionDebtorsStatsCards'
import CollectionDebtorDetailDialog from './CollectionDebtorDetailDialog'

/**
 * Clientes con deuda (módulo Cobranzas): los clientes del ERP con saldo en HC y/o BK, con lo de cada
 * empresa por separado. Los datos son la copia diaria de los estados de cuenta (solo lectura).
 */
const CollectionDebtorsView = () => {
  const { debtors, totals, debtorsCount, syncedAt, isLoading, search, setSearch } = useCollectionDebtors()
  const [openCode, setOpenCode] = useState<string | null>(null)
  const columns = useMemo(() => buildCollectionDebtorColumns(debtor => setOpenCode(debtor.clientCode)), [])
  const neverSynced = !syncedAt.hc && !syncedAt.bk

  return (
    <Grid container spacing={6}>
      {!neverSynced && <CollectionDebtorsStatsCards totals={totals} syncedAt={syncedAt} debtorsCount={debtorsCount} />}

      <Grid size={12}>
        <Card>
          <CardHeader
            title='Clientes con deuda'
            subheader='Estados de cuenta de HC y BK sincronizados desde el ERP. Hacé clic en un cliente para ver sus facturas.'
            action={
              <CustomChip
                rounded
                skin='light'
                color='secondary'
                icon={<Icon icon='tabler:lock' fontSize='1rem' />}
                label='Solo lectura'
              />
            }
          />
          {neverSynced && !isLoading && (
            <Box sx={{ px: 6, pb: 4 }}>
              <Alert severity='info'>
                Todavía no hay estados de cuenta sincronizados. Se sincronizan solos todos los días, o a mano desde
                Módulos &gt; Cobranzas &gt; Estados de cuenta.
              </Alert>
            </Box>
          )}
          <CardContent>
            <CustomTextField
              fullWidth
              value={search}
              placeholder='Buscar por razón social, ID o CUIT...'
              onChange={e => setSearch(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position='start'>
                      <Icon icon='tabler:search' fontSize='1.125rem' />
                    </InputAdornment>
                  )
                }
              }}
            />
          </CardContent>
          <Divider sx={{ m: '0 !important' }} />
          <DataGrid
            autoHeight
            rowHeight={62}
            loading={isLoading}
            rows={debtors}
            getRowId={row => row.clientCode}
            columns={columns}
            disableColumnMenu
            disableRowSelectionOnClick
            onRowClick={({ row }) => setOpenCode(row.clientCode)}
            pageSizeOptions={[10, 25, 50]}
            initialState={{
              pagination: { paginationModel: { page: 0, pageSize: 25 } },
              sorting: { sortModel: [{ field: 'totalBalance', sort: 'desc' }] }
            }}
            localeText={{ noRowsLabel: 'No hay clientes con deuda para mostrar' }}
            sx={{ '& .MuiDataGrid-row': { cursor: 'pointer' } }}
          />
        </Card>
      </Grid>

      <CollectionDebtorDetailDialog clientCode={openCode} onClose={() => setOpenCode(null)} />
    </Grid>
  )
}

export default CollectionDebtorsView
