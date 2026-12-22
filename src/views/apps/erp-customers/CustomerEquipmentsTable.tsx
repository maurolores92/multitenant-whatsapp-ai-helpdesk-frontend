// ** React Imports
import { useMemo, useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import InputAdornment from '@mui/material/InputAdornment'
import { DataGrid } from '@mui/x-data-grid'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Types & Columns
import { ALL_CONTRACT_TYPES, CustomerEquipment } from './types'
import { buildCustomerEquipmentColumns } from './CustomerEquipmentsColumns'

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

/** Texto en el que busca el filtro: nombre, N° interno, serie, ubicación y tipo de contrato. */
const searchableText = (equipment: CustomerEquipment) =>
  normalize(
    [
      equipment.name,
      equipment.internalCode,
      equipment.serialNumber,
      equipment.location,
      equipment.address,
      equipment.contract?.contractTypeName
    ]
      .filter(Boolean)
      .join(' ')
  )

/** Tipos de contrato presentes en los equipos del cliente, con cuántos equipos tiene cada uno. */
const countContractTypes = (equipments: CustomerEquipment[]) => {
  const counts = new Map<string, number>()
  for (const equipment of equipments) {
    const name = equipment.contract?.contractTypeName
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1)
  }

  return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b))
}

/** Equipos del cliente con su tipo de contrato y cobertura: búsqueda, filtro por contrato y paginación local. */
const CustomerEquipmentsTable = ({ equipments }: { equipments: CustomerEquipment[] }) => {
  const [search, setSearch] = useState('')
  const [contractType, setContractType] = useState(ALL_CONTRACT_TYPES)
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })

  const columns = useMemo(() => buildCustomerEquipmentColumns(), [])
  const contractTypes = useMemo(() => countContractTypes(equipments), [equipments])

  const rows = useMemo(() => {
    const term = normalize(search.trim())

    return equipments.filter(
      equipment =>
        (contractType === ALL_CONTRACT_TYPES || equipment.contract?.contractTypeName === contractType) &&
        (!term || searchableText(equipment).includes(term))
    )
  }, [equipments, search, contractType])

  const resetPage = () => setPaginationModel(prev => ({ ...prev, page: 0 }))

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 7 }}>
          <CustomTextField
            fullWidth
            value={search}
            label='Buscar equipo'
            placeholder='Modelo, N° de equipo, serie o ubicación...'
            onChange={e => {
              setSearch(e.target.value)
              resetPage()
            }}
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
        <Grid size={{ xs: 12, sm: 5 }}>
          <CustomTextField
            select
            fullWidth
            label='Tipo de contrato'
            value={contractType}
            onChange={e => {
              setContractType(e.target.value)
              resetPage()
            }}
          >
            <MenuItem value={ALL_CONTRACT_TYPES}>Todos ({equipments.length})</MenuItem>
            {contractTypes.map(([name, count]) => (
              <MenuItem key={name} value={name}>
                {name} ({count})
              </MenuItem>
            ))}
          </CustomTextField>
        </Grid>
      </Grid>

      <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
        <DataGrid
          autoHeight
          rowHeight={60}
          rows={rows}
          columns={columns}
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          pageSizeOptions={[10, 25, 50]}
          disableColumnMenu
          disableRowSelectionOnClick
          localeText={{ noRowsLabel: 'No hay equipos para mostrar' }}
          sx={{ border: 0 }}
        />
      </Box>
    </Box>
  )
}

export default CustomerEquipmentsTable
