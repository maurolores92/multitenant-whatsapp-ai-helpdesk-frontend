// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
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
import CardStatsHorizontalWithDetails from 'src/@core/components/card-statistics/card-stats-horizontal-with-details'

// ** API, Hooks & Subcomponents
import { useAuth } from 'src/hooks/useAuth'
import AddUserDialog from './AddUserDialog'
import { EditUserDialog, ChangePasswordDialog } from './UserModals'
import DeleteUserDialog from './DeleteUserDialog'
import { buildUserColumns } from './UsersTableColumns'
import { useUserEditing } from './useUserEditing'
import { UserRoleFilter, useUsers } from './useUsers'
import { useUserPasswordChange } from './useUserPasswordChange'
import { UserItem } from './types'

const UsersView = () => {
  const { user: sessionUser } = useAuth()
  const { filteredUsers, counts, isLoading, reloadUsers, searchQuery, setSearchQuery, roleFilter, setRoleFilter, toggleStatus, deleteUser } =
    useUsers()
  const password = useUserPasswordChange()
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [userToDelete, setUserToDelete] = useState<UserItem | null>(null)

  const { editingUser, editForm, setEditForm, isSubmittingEdit, openEditDialog, closeEditDialog, handleEditSubmit } =
    useUserEditing(reloadUsers)

  const columns = buildUserColumns({
    sessionUserId: sessionUser?.id,
    onEdit: openEditDialog,
    onChangePassword: password.openPasswordDialog,
    onToggleStatus: toggleStatus,
    onDelete: setUserToDelete
  })

  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <CardStatsHorizontalWithDetails
          stats={String(counts.total)}
          trend='positive'
          trendDiff='Total'
          title='Total Usuarios'
          subtitle='Miembros registrados'
          avatarColor='primary'
          icon='tabler:users'
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <CardStatsHorizontalWithDetails
          stats={String(counts.active)}
          trend='positive'
          trendDiff='Activos'
          title='Cuentas Activas'
          subtitle='Con acceso habilitado'
          avatarColor='success'
          icon='tabler:user-check'
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <CardStatsHorizontalWithDetails
          stats={String(counts.operators)}
          trend='positive'
          trendDiff='Módulos'
          title='Operadores'
          subtitle='Asignados a uno o más módulos'
          avatarColor='warning'
          icon='tabler:headset'
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <CardStatsHorizontalWithDetails
          stats={String(counts.admins)}
          trend='positive'
          trendDiff='Gestión'
          title='Administradores'
          subtitle='Control de plataforma'
          avatarColor='info'
          icon='tabler:shield-check'
        />
      </Grid>

      <Grid size={12}>
        <Card>
          <CardHeader
            title='Gestión de Usuarios del Equipo'
            subheader='Administra operadores y administradores, asigna roles, módulos y contraseñas'
            action={
              <Button
                variant='contained'
                startIcon={<Icon icon='tabler:plus' />}
                onClick={() => setIsAddDialogOpen(true)}
              >
                Nuevo Usuario
              </Button>
            }
          />
          <CardContent>
            <Grid container spacing={4}>
              <Grid size={{ xs: 12, sm: 8 }}>
                <CustomTextField
                  fullWidth
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder='Buscar por nombre o correo electrónico...'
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
                  value={roleFilter}
                  onChange={e => setRoleFilter(e.target.value as UserRoleFilter)}
                >
                  <MenuItem value='ALL'>Todos los Roles</MenuItem>
                  {sessionUser?.role === 'SUPER_ADMIN' && (
                    <MenuItem value='SUPER_ADMIN'>Superadministradores</MenuItem>
                  )}
                  <MenuItem value='ADMIN'>Administradores</MenuItem>
                  <MenuItem value='OPERATOR'>Operadores</MenuItem>
                </CustomTextField>
              </Grid>
            </Grid>
          </CardContent>
          <Divider sx={{ m: '0 !important' }} />
          <DataGrid
            autoHeight
            rowHeight={62}
            loading={isLoading}
            rows={filteredUsers}
            columns={columns}
            disableRowSelectionOnClick
            pageSizeOptions={[10, 25, 50]}
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
          />
        </Card>
      </Grid>

      <AddUserDialog open={isAddDialogOpen} onClose={() => setIsAddDialogOpen(false)} onSuccess={reloadUsers} />

      <EditUserDialog
        user={editingUser}
        currentUserId={sessionUser?.id}
        form={editForm}
        isSubmitting={isSubmittingEdit}
        onClose={closeEditDialog}
        onChangeForm={setEditForm}
        onSubmit={handleEditSubmit}
      />

      <ChangePasswordDialog
        user={password.passwordUser}
        newPassword={password.newPassword}
        confirmPassword={password.confirmPassword}
        showPassword={password.showPassword}
        isSubmitting={password.isSubmitting}
        onClose={password.closePasswordDialog}
        onChangeNewPassword={password.setNewPassword}
        onChangeConfirmPassword={password.setConfirmPassword}
        onToggleShowPassword={password.toggleShowPassword}
        onSubmit={password.submitPassword}
      />

      <DeleteUserDialog user={userToDelete} onClose={() => setUserToDelete(null)} onConfirm={deleteUser} />
    </Grid>
  )
}

export default UsersView
