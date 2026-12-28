// ** MUI Imports
import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { GridColDef } from '@mui/x-data-grid'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'

// ** Types & Subcomponents
import ContractTypeChip from './ContractTypeChip'
import { COVERAGE_ITEMS } from './coverageOverrideForm'
import { CONTRACT_STATUS_META, CustomerEquipment, EffectiveCoverage, EquipmentContract } from './types'

const EFFECTIVE_KEY = {
  includesTechnicalService: 'technicalService',
  includesParts: 'parts',
  includesToner: 'toner'
} as const

const Muted = ({ children }: { children: string }) => (
  <Typography variant='body2' sx={{ color: 'text.disabled' }}>
    {children}
  </Typography>
)

/**
 * Servicio técnico, repuestos y tóner: verde si está incluido, gris si se paga aparte. Muestra la
 * cobertura final (la excepción de WhatsApp IA manda sobre el ERP) y la marca si hay excepción.
 */
const CoverageIcons = ({ contract, coverage }: { contract: EquipmentContract | null; coverage: EffectiveCoverage }) => {
  if (contract?.contractKind === 'TYM' && !coverage.hasOverride) {
    return (
      <Typography variant='body2' sx={{ color: 'text.secondary' }}>
        Paga todo aparte
      </Typography>
    )
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      {coverage.hasOverride && (
        <Tooltip title='Tiene una excepción cargada en WhatsApp IA: manda sobre lo que dice el ERP'>
          <Box component='span' aria-label='Con excepción' sx={{ display: 'flex', color: 'warning.main' }}>
            <Icon icon='tabler:adjustments-alt' fontSize='1.25rem' />
          </Box>
        </Tooltip>
      )}
      {COVERAGE_ITEMS.map(item => {
        const included = coverage[EFFECTIVE_KEY[item.key]]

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

/** onEditCoverage: solo con el permiso "Editar cobertura de equipos", abre el formulario de excepción. */
interface ColumnOptions {
  onEditCoverage?: (equipment: CustomerEquipment) => void
}

/** Columnas del listado de equipos dentro del detalle del cliente. */
export const buildCustomerEquipmentColumns = ({
  onEditCoverage
}: ColumnOptions = {}): GridColDef<CustomerEquipment>[] => [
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
    renderCell: ({ row }) =>
      row.coverage ? <CoverageIcons contract={row.contract} coverage={row.coverage} /> : <Muted>—</Muted>
  },
  {
    flex: 0.14,
    minWidth: 130,
    field: 'fixedCopies',
    headerName: 'Copias fijas',
    sortable: false,
    valueGetter: (_value, row) => fixedCopiesLabel(row.contract)
  },
  ...(onEditCoverage
    ? [
        {
          width: 80,
          field: 'actions',
          display: 'flex',
          headerName: '',
          sortable: false,
          renderCell: ({ row }) =>
            row.isLocalEquipment ? (
              <Tooltip title='Editar cobertura'>
                <IconButton
                  size='small'
                  aria-label={`Editar cobertura de ${row.name}`}
                  onClick={() => onEditCoverage(row)}
                >
                  <Icon icon='tabler:edit' />
                </IconButton>
              </Tooltip>
            ) : null
        } satisfies GridColDef<CustomerEquipment>
      ]
    : [])
]
