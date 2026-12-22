// ** MUI Imports
import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { GridColDef } from '@mui/x-data-grid'

// ** Custom Components
import Icon from 'src/@core/components/icon'

// ** Types
import { ErpCustomerItem } from './types'
import ContractTypeChip from './ContractTypeChip'

/** Columnas del listado de clientes sincronizados del ERP. */
export const buildErpCustomerColumns = (onOpen: (customer: ErpCustomerItem) => void): GridColDef[] => [
  {
    flex: 0.12,
    minWidth: 100,
    field: 'externalCode',
    headerName: 'Código',
    sortable: false,
    valueGetter: (_value, row: ErpCustomerItem) => row.externalCode || '—'
  },
  {
    flex: 0.3,
    minWidth: 220,
    field: 'name',
    display: 'flex',
    headerName: 'Cliente',
    sortable: false,
    renderCell: ({ row }: { row: ErpCustomerItem }) => (
      <Box sx={{ minWidth: 0 }}>
        <Typography noWrap variant='body2' sx={{ fontWeight: 600, lineHeight: 1.3 }}>
          {row.name}
        </Typography>
        {row.companyName && row.companyName !== row.name && (
          <Typography noWrap variant='caption' sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.3 }}>
            {row.companyName}
          </Typography>
        )}
      </Box>
    )
  },
  {
    flex: 0.15,
    minWidth: 130,
    field: 'locality',
    headerName: 'Localidad',
    sortable: false,
    valueGetter: (_value, row: ErpCustomerItem) => row.locality || '—'
  },
  {
    flex: 0.24,
    minWidth: 200,
    field: 'contractTypes',
    display: 'flex',
    headerName: 'Contratos',
    sortable: false,
    renderCell: ({ row }: { row: ErpCustomerItem }) =>
      row.contractTypes.length === 0 ? (
        <Typography variant='body2' sx={{ color: 'text.disabled' }}>
          Sin contrato
        </Typography>
      ) : (
        <Box sx={{ display: 'flex', gap: 1, overflow: 'hidden' }}>
          {row.contractTypes.map(type => (
            <ContractTypeChip key={type.name} name={type.name} kind={type.kind} />
          ))}
        </Box>
      )
  },
  {
    flex: 0.1,
    minWidth: 90,
    field: 'equipmentsCount',
    headerName: 'Equipos',
    sortable: false,
    headerAlign: 'center',
    align: 'center'
  },
  {
    flex: 0.1,
    minWidth: 110,
    field: 'openTicketsCount',
    display: 'flex',
    headerName: 'Tickets abiertos',
    sortable: false,
    headerAlign: 'center',
    align: 'center',
    renderCell: ({ row }: { row: ErpCustomerItem }) => (
      <Typography variant='body2' sx={{ fontWeight: row.openTicketsCount > 0 ? 700 : 400 }}>
        {row.openTicketsCount}
      </Typography>
    )
  },
  {
    flex: 0.06,
    minWidth: 70,
    field: 'actions',
    display: 'flex',
    headerName: '',
    sortable: false,
    align: 'center',
    renderCell: ({ row }: { row: ErpCustomerItem }) => (
      <Tooltip title='Ver detalle'>
        <IconButton size='small' aria-label={`Ver detalle de ${row.name}`} onClick={() => onOpen(row)}>
          <Icon icon='tabler:eye' />
        </IconButton>
      </Tooltip>
    )
  }
]
