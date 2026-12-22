// ** MUI Imports
import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { GridColDef } from '@mui/x-data-grid'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'

// ** Types & Subcomponents
import ContractTypeChip from './ContractTypeChip'
import { CONTRACT_STATUS_META, CustomerEquipment, EquipmentContract } from './types'

const COVERAGE_ITEMS: Array<{
  key: 'includesTechnicalService' | 'includesParts' | 'includesToner'
  label: string
  icon: string
}> = [
  { key: 'includesTechnicalService', label: 'Servicio técnico', icon: 'tabler:tool' },
  { key: 'includesParts', label: 'Repuestos', icon: 'tabler:settings' },
  { key: 'includesToner', label: 'Tóner', icon: 'tabler:droplet' }
]

const Muted = ({ children }: { children: string }) => (
  <Typography variant='body2' sx={{ color: 'text.disabled' }}>
    {children}
  </Typography>
)

/** Servicio técnico, repuestos y tóner: verde si el contrato lo incluye, gris si se paga aparte. */
const CoverageIcons = ({ contract }: { contract: EquipmentContract }) => {
  if (contract.contractKind === 'TYM') {
    return (
      <Typography variant='body2' sx={{ color: 'text.secondary' }}>
        Paga todo aparte
      </Typography>
    )
  }

  return (
    <Box sx={{ display: 'flex', gap: 1.5 }}>
      {COVERAGE_ITEMS.map(item => {
        const included = contract[item.key]

        return (
          <Tooltip key={item.key} title={`${item.label}: ${included ? 'incluido' : 'no incluido'}`}>
            <Box
              component='span'
              aria-label={`${item.label}: ${included ? 'incluido' : 'no incluido'}`}
              sx={{ display: 'flex', color: included ? 'success.main' : 'text.disabled' }}
            >
              <Icon icon={item.icon} fontSize='1.25rem' />
            </Box>
          </Tooltip>
        )
      })}
    </Box>
  )
}

/** "B/N 3000 · Color 500" con las copias fijas de cada contrato vigente o suspendido. */
const fixedCopiesLabel = (contract: EquipmentContract | null) =>
  contract?.contracts
    .map(
      item =>
        `${item.isColor ? 'Color' : 'B/N'} ${item.fixedCopies ?? 0}` +
        (item.status && item.status !== 'ACTIVE' ? ` (${CONTRACT_STATUS_META[item.status]?.label ?? item.status})` : '')
    )
    .join(' · ') || '—'

/** Columnas del listado de equipos dentro del detalle del cliente. */
export const buildCustomerEquipmentColumns = (): GridColDef<CustomerEquipment>[] => [
  {
    flex: 0.3,
    minWidth: 220,
    field: 'name',
    display: 'flex',
    headerName: 'Equipo',
    sortable: true,
    renderCell: ({ row }) => (
      <Box sx={{ minWidth: 0 }}>
        <Typography noWrap variant='body2' sx={{ fontWeight: 600 }}>
          {row.name}
        </Typography>
        <Typography noWrap variant='caption' sx={{ color: 'text.secondary', display: 'block' }}>
          {[row.internalCode ? `N° ${row.internalCode}` : null, row.serialNumber ? `Serie ${row.serialNumber}` : null]
            .filter(Boolean)
            .join(' · ') || 'Sin código'}
        </Typography>
      </Box>
    )
  },
  {
    flex: 0.2,
    minWidth: 160,
    field: 'location',
    headerName: 'Ubicación',
    sortable: false,
    valueGetter: (_value, row) => row.location || row.address || '—'
  },
  {
    flex: 0.22,
    minWidth: 190,
    field: 'contractType',
    display: 'flex',
    headerName: 'Tipo de contrato',
    sortable: true,
    valueGetter: (_value, row) => row.contract?.contractTypeName ?? '',
    renderCell: ({ row }) => {
      if (!row.contract) return <Muted>Sin datos de contrato</Muted>
      const status = row.contract.contractStatus ? CONTRACT_STATUS_META[row.contract.contractStatus] : null

      return (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <ContractTypeChip name={row.contract.contractTypeName} kind={row.contract.contractKind} />
          {status && row.contract.contractStatus !== 'ACTIVE' && (
            <CustomChip rounded size='small' skin='light' color={status.color} label={status.label} />
          )}
        </Box>
      )
    }
  },
  {
    flex: 0.14,
    minWidth: 130,
    field: 'coverage',
    display: 'flex',
    headerName: 'Incluye',
    sortable: false,
    renderCell: ({ row }) => (row.contract ? <CoverageIcons contract={row.contract} /> : <Muted>—</Muted>)
  },
  {
    flex: 0.14,
    minWidth: 130,
    field: 'fixedCopies',
    headerName: 'Copias fijas',
    sortable: false,
    valueGetter: (_value, row) => fixedCopiesLabel(row.contract)
  }
]
