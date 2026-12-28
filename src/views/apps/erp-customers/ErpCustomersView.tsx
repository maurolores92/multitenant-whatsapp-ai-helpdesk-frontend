// ** React Imports
import { useMemo, useState } from 'react'

// ** MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Divider from '@mui/material/Divider'
import MenuItem from '@mui/material/MenuItem'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import InputAdornment from '@mui/material/InputAdornment'
import { DataGrid } from '@mui/x-data-grid'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Hooks & Subcomponents
import { useErpCustomers } from './useErpCustomers'
import { buildErpCustomerColumns } from './ErpCustomersTableColumns'
import ErpCustomerDetailDialog from './ErpCustomerDetailDialog'
import { ALL_CONTRACT_TYPES, CustomerOrigin, NO_CONTRACT, formatDate } from './types'
import brand from 'src/configs/brand'

const SYNC_STATUS_COLOR: Record<string, 'success' | 'warning' | 'error'> = {
  SUCCESS: 'success',
  PARTIAL: 'warning',
  FAILED: 'error'
}

/**
 * Clientes, equipos y contratos tal como quedaron en WhatsApp IA después de la sincronización
 * diaria con el ERP (00:00 hs). La página no consulta al ERP.
 */
const ErpCustomersView = () => {
  const list = useErpCustomers()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const columns = useMemo(() => buildErpCustomerColumns(customer => setSelectedId(customer.id)), [])

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <Card>
          <CardHeader
            title='Clientes y Equipos'
            subheader={`Datos guardados de la sincronización diaria con ${brand.erpName}: clientes, equipos, tipo de contrato y cobertura.`}
            action={
              <CustomChip
                rounded
                skin='light'
                size='small'
                color={SYNC_STATUS_COLOR[list.lastSyncStatus || ''] || 'secondary'}
                icon={<Icon icon='tabler:refresh' fontSize='1rem' />}
                label={`Última sincronización: ${formatDate(list.lastSyncAt, true)}`}
              />
            }
          />
          <CardContent>
            <Grid container spacing={4}>
              <Grid size={{ xs: 12, md: 6 }}>
                <CustomTextField
                  fullWidth
                  value={list.search}
                  label='Buscar'
                  onChange={e => list.setSearch(e.target.value)}
                  placeholder='Buscar por nombre, razón social, código, CUIT o teléfono...'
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
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <CustomTextField
                  select
                  fullWidth
                  label='Origen'
                  value={list.origin}
                  onChange={e => list.setOrigin(e.target.value as CustomerOrigin)}
                >
                  <MenuItem value='erp'>Clientes del ERP</MenuItem>
                  <MenuItem value='whatsapp'>No registrados (solo WhatsApp)</MenuItem>
                </CustomTextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <CustomTextField
                  select
                  fullWidth
                  label='Tipo de contrato'
                  value={list.contractType}
                  disabled={list.origin === 'whatsapp'}
                  onChange={e => list.setContractType(e.target.value)}
                >
                  <MenuItem value={ALL_CONTRACT_TYPES}>Todos</MenuItem>
                  {list.contractTypes.map(type => (
                    <MenuItem key={type.name} value={type.name}>
                      {type.name} ({type.equipmentsCount} {type.equipmentsCount === 1 ? 'equipo' : 'equipos'})
                    </MenuItem>
                  ))}
                  <MenuItem value={NO_CONTRACT}>Sin contrato (sin equipos)</MenuItem>
                </CustomTextField>
              </Grid>
            </Grid>
          </CardContent>
          <Divider sx={{ m: '0 !important' }} />
          <DataGrid
            autoHeight
            rowHeight={46}
            loading={list.isLoading}
            rows={list.customers}
            columns={columns}
            rowCount={list.total}
            paginationMode='server'
            paginationModel={list.paginationModel}
            onPaginationModelChange={list.setPaginationModel}
            pageSizeOptions={[10, 25, 50]}
            disableColumnMenu
            disableRowSelectionOnClick
            onRowDoubleClick={({ row }) => setSelectedId(row.id)}
            localeText={{ noRowsLabel: 'No hay clientes para mostrar' }}
          />
        </Card>
      </Grid>

      <ErpCustomerDetailDialog customerId={selectedId} onClose={() => setSelectedId(null)} />
    </Grid>
  )
}

export default ErpCustomersView
