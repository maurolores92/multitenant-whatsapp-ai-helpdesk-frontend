// ** React Imports
import { useState, useEffect, useMemo, FormEvent } from 'react'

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

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'
import CardStatsHorizontalWithDetails from 'src/@core/components/card-statistics/card-stats-horizontal-with-details'

// ** API, Hooks & Subcomponents
import api from 'src/configs/api'
import { useAuth } from 'src/hooks/useAuth'
import { UserItem } from './types'
import AddUserDialog from './AddUserDialog'
import { EditUserDialog, ChangePasswordDialog } from './UserModals'
import { buildUserColumns } from './UsersTableColumns'
import { useUserEditing } from './useUserEditing'

const UsersView = () => {
  const { user: sessionUser } = useAuth()
  const [users, setUsers] = useState<UserItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'SUPER_ADMIN' | 'ADMIN' | 'OPERATOR'>('ALL')
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)

  const [passwordModalUser, setPasswordModalUser] = useState<UserItem | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [isSubmittingPassword, setIsSubmittingPassword] = useState(false)


  const fetchUsers = async () => {
    try {
      setIsLoading(true)
      const res = await api.get('/users')
      setUsers(Array.isArray(res.data) ? res.data : [])
    } catch {
      toast.error('Error al cargar el listado de usuarios')
    } finally {
      setIsLoading(false)
    }
  }

  const { editingUser, editForm, setEditForm, isSubmittingEdit, openEditDialog, closeEditDialog, handleEditSubmit } =
    useUserEditing(fetchUsers)

  useEffect(() => {
    fetchUsers()
  }, [])

  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const matchesSearch =
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesRole = roleFilter === 'ALL' || u.role === roleFilter

      return matchesSearch && matchesRole
    })
  }, [users, searchQuery, roleFilter])

  const handleToggleStatus = async (user: UserItem) => {
    try {
      const res = await api.patch(`/users/${user.id}/toggle-status`)
      toast.success(`Usuario ${user.name} ${res.data.isActive ? 'activado' : 'inactivado'}`)
      fetchUsers()
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'No se pudo cambiar el estado')
    }
  }

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!passwordModalUser) return
    if (newPassword.length < 6) {
      toast.error('La contraseña debe tener al menos 6 caracteres')

      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('Las contraseñas no coinciden')

      return
    }
    setIsSubmittingPassword(true)
    try {
      await api.patch(`/users/${passwordModalUser.id}/password`, { newPassword })
      toast.success(`Contraseña actualizada para ${passwordModalUser.name}`)
      setPasswordModalUser(null)
      setNewPassword('')
      setConfirmPassword('')
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'No se pudo actualizar la contraseña')
    } finally {
      setIsSubmittingPassword(false)
    }
  }

  const columns = buildUserColumns({
    sessionUserId: sessionUser?.id,
    onEdit: openEditDialog,
    onChangePassword: row => {
      setPasswordModalUser(row)
      setNewPassword('')
      setConfirmPassword('')
    },
    onToggleStatus: handleToggleStatus
  })

  const activeCount = users.filter(u => u.isActive).length
  const operatorCount = users.filter(u => u.role === 'OPERATOR').length
  const adminCount = users.filter(u => u.role === 'ADMIN' || u.role === 'SUPER_ADMIN').length

  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <CardStatsHorizontalWithDetails
          stats={String(users.length)}
          trend='positive'
          trendDiff='+100'
          title='Total Usuarios'
          subtitle='Miembros registrados'
          avatarColor='primary'
          icon='tabler:users'
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <CardStatsHorizontalWithDetails
          stats={String(activeCount)}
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
          stats={String(operatorCount)}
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
          stats={String(adminCount)}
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
                  onChange={e => setRoleFilter(e.target.value as any)}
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

      <AddUserDialog open={isAddDialogOpen} onClose={() => setIsAddDialogOpen(false)} onSuccess={fetchUsers} />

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
        user={passwordModalUser}
        newPassword={newPassword}
        confirmPassword={confirmPassword}
        showPassword={showNewPassword}
        isSubmitting={isSubmittingPassword}
        onClose={() => setPasswordModalUser(null)}
        onChangeNewPassword={setNewPassword}
        onChangeConfirmPassword={setConfirmPassword}
        onToggleShowPassword={() => setShowNewPassword(!showNewPassword)}
        onSubmit={handlePasswordSubmit}
      />
    </Grid>
  )
}

export default UsersView
