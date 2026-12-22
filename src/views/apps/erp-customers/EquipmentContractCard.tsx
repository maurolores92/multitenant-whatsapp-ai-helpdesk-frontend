// ** MUI Imports
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'

// ** Types
import { CONTRACT_KIND_META, CONTRACT_STATUS_META, CustomerEquipment, EquipmentContract } from './types'

const CoverageItem = ({ label, included }: { label: string; included: boolean }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
    <Box component='span' sx={{ display: 'flex', color: included ? 'success.main' : 'text.disabled' }}>
      <Icon icon={included ? 'tabler:circle-check' : 'tabler:circle-x'} fontSize='1.125rem' />
    </Box>
    <Typography variant='body2' sx={{ color: included ? 'text.primary' : 'text.secondary' }}>
      {label}: <strong>{included ? 'Incluido' : 'No incluido'}</strong>
    </Typography>
  </Box>
)

const ContractDetail = ({ contract }: { contract: EquipmentContract }) => {
  const kind = CONTRACT_KIND_META[contract.contractKind]
  const status = contract.contractStatus ? CONTRACT_STATUS_META[contract.contractStatus] : null

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        <CustomChip rounded size='small' skin='light' color={kind.color} label={kind.label} />
        <Typography variant='body2' sx={{ fontWeight: 600 }}>
          {contract.contractTypeName || 'Sin tipo de contrato'}
        </Typography>
        {status && <CustomChip rounded size='small' skin='light' color={status.color} label={status.label} />}
      </Box>

      {contract.contractKind === 'TYM' ? (
        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
          TyM: insumos, repuestos y servicio técnico se pagan aparte.
        </Typography>
      ) : (
        <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
          <CoverageItem label='Servicio técnico' included={contract.includesTechnicalService} />
          <CoverageItem label='Repuestos' included={contract.includesParts} />
          <CoverageItem label='Tóner' included={contract.includesToner} />
        </Box>
      )}

      {contract.contracts.length > 0 && (
        <Typography variant='caption' sx={{ color: 'text.secondary' }}>
          {contract.contracts
            .map(
              item =>
                `${item.isColor ? 'Color' : 'B/N'}: ${item.fixedCopies ?? 0} copias fijas` +
                (item.status && item.status !== 'ACTIVE'
                  ? ` (${CONTRACT_STATUS_META[item.status]?.label ?? item.status})`
                  : '')
            )
            .join(' · ')}
        </Typography>
      )}
    </Box>
  )
}

/** Un equipo del cliente con su tipo de contrato y cobertura según la última sincronización. */
const EquipmentContractCard = ({ equipment }: { equipment: CustomerEquipment }) => {
  const identifiers = [
    equipment.internalCode ? `N° ${equipment.internalCode}` : null,
    equipment.serialNumber ? `Serie ${equipment.serialNumber}` : null,
    equipment.location || equipment.address
  ].filter(Boolean)

  return (
    <Paper variant='outlined' sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box>
        <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
          {equipment.name}
        </Typography>
        {identifiers.length > 0 && (
          <Typography variant='caption' sx={{ color: 'text.secondary' }}>
            {identifiers.join(' · ')}
          </Typography>
        )}
      </Box>
      {equipment.contract ? (
        <ContractDetail contract={equipment.contract} />
      ) : (
        <Typography variant='body2' sx={{ color: 'text.disabled' }}>
          Sin datos de contrato en la última sincronización.
        </Typography>
      )}
    </Paper>
  )
}

export default EquipmentContractCard
