// ** React Imports
import { useMemo, useState } from 'react'

// ** MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import MenuItem from '@mui/material/MenuItem'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import InputAdornment from '@mui/material/InputAdornment'
import { DataGrid } from '@mui/x-data-grid'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Hooks & Subcomponents
import { useAccountingClients } from './useAccountingClients'
import { useAccountingClientOptOut } from './useAccountingClientOptOut'
import { buildAccountingClientColumns } from './AccountingClientsTableColumns'
import AccountingClientFormDialog from './AccountingClientFormDialog'
import DeleteAccountingClientDialog from './DeleteAccountingClientDialog'
import AccountingClientOptOutDialog from './AccountingClientOptOutDialog'
import AccountingClientReplyResetDialog from './AccountingClientReplyResetDialog'
import { useAccountingClientReplyReset } from './useAccountingClientReplyReset'
import AccountingClientCountersDialog from './AccountingClientCountersDialog'
import { useAccountingClientCounters } from './useAccountingClientCounters'
import ImportAccountingClientsDialog from './ImportAccountingClientsDialog'
import AccountingClientStageFilters from './AccountingClientStageFilters'
import { AccountingClientItem, StatusFilter } from './types'

/**
 * Clientes Contadores: destinatarios de los mensajes mensuales por WhatsApp del módulo Contadores.
 */
const AccountingClientsView = () => {
  const list = useAccountingClients()
  const [formState, setFormState] = useState<{ open: boolean; client: AccountingClientItem | null }>({
    open: false,
    client: null
  })
  const [clientToDelete, setClientToDelete] = useState<AccountingClientItem | null>(null)
  const [clientToToggleOptOut, setClientToToggleOptOut] = useState<AccountingClientItem | null>(null)
  const { toggleOptOut } = useAccountingClientOptOut(list.loadClients)
  const [clientToResetReply, setClientToResetReply] = useState<AccountingClientItem | null>(null)
  const { resetReply } = useAccountingClientReplyReset(list.loadClients)
  const [clientForCounters, setClientForCounters] = useState<AccountingClientItem | null>(null)
  const counters = useAccountingClientCounters(list.loadClients)
  const [isImportOpen, setIsImportOpen] = useState(false)

  const columns = useMemo(
    () =>
      buildAccountingClientColumns({
        onToggleStatus: list.toggleStatus,
        onToggleOptOut: setClientToToggleOptOut,
        onResetReply: setClientToResetReply,
        onOpenCounters: setClientForCounters,
        onEdit: client => setFormState({ open: true, client }),
        onDelete: setClientToDelete
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <Card>
          <CardHeader
            title='Clientes Contadores'
            subheader='Clientes que reciben los mensajes mensuales por WhatsApp y el seguimiento de sus respuestas.'
            action={
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant='outlined'
                  color='secondary'
                  disabled={list.isExporting}
                  startIcon={<Icon icon='tabler:file-spreadsheet' />}
                  onClick={list.exportCounters}
                >
                  {list.isExporting ? 'Exportando...' : 'Exportar contadores'}
                </Button>
                <Button
                  variant='outlined'
                  startIcon={<Icon icon='tabler:file-import' />}
                  onClick={() => setIsImportOpen(true)}
                >
                  Importar Excel
                </Button>
                <Button
                  variant='contained'
                  startIcon={<Icon icon='tabler:plus' />}
                  onClick={() => setFormState({ open: true, client: null })}
                >
                  Nuevo cliente
                </Button>
              </Box>
            }
          />
          <CardContent>
            <Grid container spacing={4}>
              <Grid size={{ xs: 12, sm: 8 }}>
                <CustomTextField
                  fullWidth
                  value={list.search}
                  onChange={e => list.setSearch(e.target.value)}
                  placeholder='Buscar por nombre o teléfono...'
                  slotProps={{ input: {
                    startAdornment: (
                      <InputAdornment position='start'>
                        <Icon icon='tabler:search' fontSize='1.125rem' />
                      </InputAdornment>
                    )
                  } }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <CustomTextField
                  select
                  fullWidth
                  value={list.status}
                  onChange={e => list.setStatus(e.target.value as StatusFilter)}
                  slotProps={{ select: { displayEmpty: true } }}
                >
                  <MenuItem value='ALL'>Envíos: todos</MenuItem>
                  <MenuItem value='active'>Envíos: activos</MenuItem>
                  <MenuItem value='inactive'>Envíos: inactivos</MenuItem>
                  <MenuItem value='opted_out'>Envíos: dados de baja</MenuItem>
                </CustomTextField>
              </Grid>
              <Grid size={12}>
                <AccountingClientStageFilters value={list.stage} summary={list.summary} onChange={list.setStage} />
              </Grid>
            </Grid>
          </CardContent>
          <Divider sx={{ m: '0 !important' }} />
          <DataGrid
            autoHeight
            rowHeight={56}
            loading={list.isLoading}
            rows={list.clients}
            columns={columns}
            rowCount={list.total}
            paginationMode='server'
            disableColumnMenu
            disableRowSelectionOnClick
            pageSizeOptions={[10, 25, 50, 100]}
            paginationModel={list.paginationModel}
            onPaginationModelChange={list.setPaginationModel}
            localeText={{ noRowsLabel: 'Todavía no hay clientes cargados' }}
          />
        </Card>
      </Grid>

      <AccountingClientFormDialog
        open={formState.open}
        client={formState.client}
        onClose={() => setFormState({ open: false, client: null })}
        onSubmit={values => list.saveClient(values, formState.client)}
      />
      <ImportAccountingClientsDialog
        open={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImported={list.loadClients}
      />
      <DeleteAccountingClientDialog
        client={clientToDelete}
        onClose={() => setClientToDelete(null)}
        onConfirm={list.deleteClient}
      />
      <AccountingClientOptOutDialog
        client={clientToToggleOptOut}
        onClose={() => setClientToToggleOptOut(null)}
        onConfirm={toggleOptOut}
      />
      <AccountingClientReplyResetDialog
        client={clientToResetReply}
        onClose={() => setClientToResetReply(null)}
        onConfirm={resetReply}
      />
      {clientForCounters && (
        <AccountingClientCountersDialog
          key={clientForCounters.id}
          client={clientForCounters}
          onClose={() => setClientForCounters(null)}
          onAdd={counters.addCounter}
          onRemove={counters.removeCounter}
          onConfirm={counters.confirmCounter}
        />
      )}
    </Grid>
  )
}

export default AccountingClientsView
