// ** React Imports
import { useEffect, useState } from 'react'

// ** MUI Imports
import Autocomplete from '@mui/material/Autocomplete'

// ** Custom Components & Configs
import CustomTextField from 'src/@core/components/mui/text-field'
import api from 'src/configs/api'

export interface SimulatorDebtor {
  clientCode: string
  businessName: string
}

interface Props {
  tenantId: string

  /** Agrega agentId/area a la URL, como el resto del entrenamiento */
  withScope: (url: string) => string
  value: SimulatorDebtor | null
  onChange: (debtor: SimulatorDebtor | null) => void
  disabled?: boolean
}

/**
 * Cobranzas: elige como qué cliente con deuda se prueba la IA. Sin cliente, la IA responde como a un
 * contacto no identificado (no informa deuda).
 */
const SimulatorDebtorPicker = ({ tenantId, withScope, value, onChange, disabled }: Props) => {
  const [search, setSearch] = useState('')
  const [options, setOptions] = useState<SimulatorDebtor[]>([])
  const [loading, setLoading] = useState(false)

  const url = withScope(`/tenants/${tenantId}/ai-training/simulate/debtors?search=${encodeURIComponent(search)}`)

  useEffect(() => {
    let active = true
    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await api.get<SimulatorDebtor[]>(url)
        if (active) setOptions(res.data ?? [])
      } catch {
        if (active) setOptions([])
      } finally {
        if (active) setLoading(false)
      }
    }, 300)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [url])

  return (
    <Autocomplete
      size='small'
      value={value}
      options={options}
      loading={loading}
      disabled={disabled}
      filterOptions={items => items}
      isOptionEqualToValue={(option, selected) => option.clientCode === selected.clientCode}
      getOptionLabel={option => `${option.businessName} (ID ${option.clientCode})`}
      onChange={(_, debtor) => onChange(debtor)}
      onInputChange={(_, text, reason) => {
        if (reason === 'input' || reason === 'clear') setSearch(text)
      }}
      noOptionsText='No hay clientes con deuda sincronizados'
      sx={{ maxWidth: 480 }}
      renderInput={params => (
        <CustomTextField
          {...params}
          label='Probar como este cliente con deuda (opcional)'
          placeholder='Buscar por razón social, ID o CUIT'
          helperText='La IA lee el estado de cuenta de ese cliente. Sin cliente, responde como a un número no identificado.'
        />
      )}
    />
  )
}

export default SimulatorDebtorPicker
