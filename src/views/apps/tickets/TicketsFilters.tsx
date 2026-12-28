// ** MUI Imports
import Box from '@mui/material/Box'
import Tab from '@mui/material/Tab'
import Grid from '@mui/material/Grid'
import Tabs from '@mui/material/Tabs'
import MenuItem from '@mui/material/MenuItem'
import InputAdornment from '@mui/material/InputAdornment'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Types
import {
  CustomerRegistrationFilter,
  TicketReason,
  TicketSource,
  TICKET_REASON_META,
  TICKET_SOURCE_META
} from './types'
import { TicketFiltersState } from './hooks/useTicketFilters'

/** Pestañas por estado/modalidad, buscador y filtros de motivo, origen y cliente. */
const TicketsFilters = ({ filters }: { filters: TicketFiltersState }) => {
  const { counts } = filters

  return (
    <Box sx={{ px: 5, pb: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Tabs
        value={filters.currentTab}
        onChange={(_, value: number) => filters.setCurrentTab(value)}
        variant='scrollable'
        scrollButtons='auto'
      >
        <Tab label={`Todos (${counts.active})`} />
        <Tab label={`Pendientes (${counts.pending})`} />
        <Tab label={`Visita Presencial (${counts.onsite})`} />
        <Tab label={`Taller / Repuestos (${counts.workshopParts})`} />
        <Tab label={`Remoto WhatsApp (${counts.remote})`} />
        <Tab label='Atendidos' />
        <Tab label='Resueltos' />
        <Tab label='Cancelados' />
      </Tabs>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6, lg: 4.5 }}>
          <CustomTextField
            fullWidth
            value={filters.searchQuery}
            onChange={e => filters.setSearchQuery(e.target.value)}
            placeholder='Buscar por ticket, orden ERP, cliente, COD_CLIENT, equipo, S/N...'
            slotProps={{ input: {
              startAdornment: (
                <InputAdornment position='start'>
                  <Icon icon='tabler:search' fontSize='1.125rem' />
                </InputAdornment>
              )
            } }}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4, md: 2, lg: 2.5 }}>
          <CustomTextField
            select
            fullWidth
            value={filters.registrationFilter}
            onChange={e => filters.setRegistrationFilter(e.target.value as CustomerRegistrationFilter)}
          >
            <MenuItem value='ALL'>Todos los Clientes</MenuItem>
            <MenuItem value='REGISTERED'>Registrados en ERP</MenuItem>
            <MenuItem value='UNREGISTERED'>{`No Registrados (${counts.unregistered})`}</MenuItem>
          </CustomTextField>
        </Grid>
        <Grid size={{ xs: 12, sm: 4, md: 2, lg: 2.5 }}>
          <CustomTextField
            select
            fullWidth
            value={filters.reasonFilter}
            onChange={e => filters.setReasonFilter(e.target.value as 'ALL' | TicketReason)}
          >
            <MenuItem value='ALL'>Todos los Motivos</MenuItem>
            {(Object.keys(TICKET_REASON_META) as TicketReason[]).map(reason => (
              <MenuItem key={reason} value={reason}>
                {TICKET_REASON_META[reason].label}
              </MenuItem>
            ))}
          </CustomTextField>
        </Grid>
        <Grid size={{ xs: 12, sm: 4, md: 2, lg: 2.5 }}>
          <CustomTextField
            select
            fullWidth
            value={filters.sourceFilter}
            onChange={e => filters.setSourceFilter(e.target.value as 'ALL' | TicketSource)}
          >
            <MenuItem value='ALL'>Todos los Orígenes</MenuItem>
            {(Object.keys(TICKET_SOURCE_META) as TicketSource[]).map(source => (
              <MenuItem key={source} value={source}>
                {TICKET_SOURCE_META[source].label}
              </MenuItem>
            ))}
          </CustomTextField>
        </Grid>
      </Grid>
    </Box>
  )
}

export default TicketsFilters
