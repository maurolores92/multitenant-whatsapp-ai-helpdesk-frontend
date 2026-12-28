// ** React Imports
import { useMemo, useState } from 'react'

// ** Next Import
import Link from 'next/link'

// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import InputAdornment from '@mui/material/InputAdornment'
import { DataGrid } from '@mui/x-data-grid'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Hooks & Subcomponents
import { useVipContacts } from './useVipContacts'
import { buildVipContactColumns } from './VipContactsTableColumns'
import VipContactFormDialog from './VipContactFormDialog'
import DeleteVipContactDialog from './DeleteVipContactDialog'
import { VipContactItem } from './types'

/**
 * Clientes VIP de Soporte Técnico: la IA nunca les responde y sus mensajes esperan a un operador.
 * Acción del módulo Soporte Técnico en Configuración > Módulos (solo superadministrador).
 */
const VipContactsView = () => {
  const list = useVipContacts()
  const [formState, setFormState] = useState<{ open: boolean; contact: VipContactItem | null }>({
    open: false,
    contact: null
  })
  const [contactToDelete, setContactToDelete] = useState<VipContactItem | null>(null)

  const columns = useMemo(
    () =>
      buildVipContactColumns({
        onToggleStatus: list.toggleStatus,
        onEdit: contact => setFormState({ open: true, contact }),
        onDelete: setContactToDelete
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <Card>
          <CardHeader
            title='Clientes VIP · Soporte Técnico'
            subheader='La IA nunca responde a estos clientes: sus mensajes aparecen en Chat Técnica esperando a un operador.'
            action={
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button component={Link} href='/companies' variant='outlined' startIcon={<Icon icon='tabler:arrow-left' />}>
                  Módulos
                </Button>
                <Button
                  variant='contained'
                  startIcon={<Icon icon='tabler:plus' />}
                  onClick={() => setFormState({ open: true, contact: null })}
                >
                  Cliente VIP
                </Button>
              </Box>
            }
          />
          <CardContent>
            <Grid container spacing={4}>
              <Grid size={{ xs: 12, sm: 6 }}>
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
            </Grid>
          </CardContent>
          <Divider sx={{ m: '0 !important' }} />
          <DataGrid
            autoHeight
            rowHeight={56}
            loading={list.isLoading}
            rows={list.contacts}
            columns={columns}
            disableColumnMenu
            disableRowSelectionOnClick
            pageSizeOptions={[10, 25, 50]}
            initialState={{ pagination: { paginationModel: { page: 0, pageSize: 10 } } }}
            localeText={{ noRowsLabel: 'Todavía no hay Clientes VIP cargados' }}
          />
        </Card>
      </Grid>

      <VipContactFormDialog
        open={formState.open}
        contact={formState.contact}
        onClose={() => setFormState({ open: false, contact: null })}
        onSubmit={values => list.saveContact(values, formState.contact)}
      />
      <DeleteVipContactDialog
        contact={contactToDelete}
        onClose={() => setContactToDelete(null)}
        onConfirm={list.deleteContact}
      />
    </Grid>
  )
}

export default VipContactsView
