// ** Custom Components
import CustomChip from 'src/@core/components/mui/chip'

// ** Types
import { CONTRACT_KIND_META, ContractKind } from './types'

interface Props {
  name: string | null
  kind: ContractKind
}

/** Tipo de contrato del ERP con el nombre real (ej. "CLIENTE ABONADO 2") y el color de su clase. */
const ContractTypeChip = ({ name, kind }: Props) => (
  <CustomChip
    rounded
    size='small'
    skin='light'
    color={CONTRACT_KIND_META[kind].color}
    label={name || CONTRACT_KIND_META[kind].label}
  />
)

export default ContractTypeChip
