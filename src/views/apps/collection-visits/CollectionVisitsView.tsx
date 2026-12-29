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

// ** Hooks, Helpers & Subcomponents
import { useCollectionVisits } from './useCollectionVisits'
import { buildCollectionVisitColumns } from './CollectionVisitsTableColumns'
import CollectionVisitsStatsCards from './CollectionVisitsStatsCards'
import CollectionVisitDialog from './CollectionVisitDialog'
import { CollectionVisit, CollectionVisitView } from './types'
import { VISIT_VIEW_OPTIONS, argentinaToday, countVisits, filterVisits } from './visitFormatters'

/**
 * Agenda de cobros (módulo Cobranzas): las visitas de cobro a domicilio que coordina la IA por WhatsApp.
 * La persona encargada de cobranzas asigna quién va a cobrar y cierra cada visita con su resultado.
 */
const CollectionVisitsView = () => {
  const { visits, isLoading, isSaving, updateVisit } = useCollectionVisits()
  const [view, setView] = useState<CollectionVisitView>('UPCOMING')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<CollectionVisit | null>(null)

  const today = argentinaToday()
  const counts = useMemo(() => countVisits(visits, today), [visits, today])
  const rows = useMemo(() => filterVisits(visits, view, search, today), [visits, view, search, today])
  const columns = useMemo(() => buildCollectionVisitColumns(today, setEditing), [today])

  return (
    <Grid container spacing={6}>
      <CollectionVisitsStatsCards counts={counts} />

      <Grid size={12}>
        <Card>
          <CardHeader
            title='Agenda de cobros'
            subheader='Visitas de cobro a domicilio coordinadas por la IA. Cobramos de lunes a viernes de 08:00 a 18:00.'
            action={
              <CustomChip
                rounded
                skin='light'
                color='primary'
                icon={<Icon icon='tabler:robot' fontSize='1rem' />}
                label='Coordinadas por la IA'
              />
            }
          />
          <CardContent>
            <Grid container spacing={4}>
              <Grid size={{ xs: 12, md: 9 }}>
                <CustomTextField
                  fullWidth
                  value={search}
                  placeholder='Buscar por cliente, ID, domicilio, contacto o cobrador...'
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
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <CustomTextField
                  select
                  fullWidth
                  value={view}
                  onChange={e => setView(e.target.value as CollectionVisitView)}
                  slotProps={{ htmlInput: { 'aria-label': 'Visitas a mostrar' } }}
                >
                  {VISIT_VIEW_OPTIONS.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </CustomTextField>
              </Grid>
            </Grid>
          </CardContent>
          <Divider sx={{ m: '0 !important' }} />
          <DataGrid
            autoHeight
            rowHeight={62}
            loading={isLoading}
            rows={rows}
            columns={columns}
            disableColumnMenu
            disableRowSelectionOnClick
            onRowClick={({ row }) => setEditing(row)}
            pageSizeOptions={[10, 25, 50]}
            initialState={{ pagination: { paginationModel: { page: 0, pageSize: 25 } } }}
            localeText={{ noRowsLabel: 'No hay visitas de cobro para mostrar' }}
            sx={{ '& .MuiDataGrid-row': { cursor: 'pointer' } }}
          />
        </Card>
      </Grid>

      <CollectionVisitDialog
        key={editing?.id ?? 'closed'}
        visit={editing}
        isSaving={isSaving}
        onClose={() => setEditing(null)}
        onSubmit={values => (editing ? updateVisit(editing.id, values) : Promise.resolve(false))}
      />
    </Grid>
  )
}

export default CollectionVisitsView
