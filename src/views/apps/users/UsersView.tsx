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
import authConfig from 'src/configs/auth'
import { useAuth } from 'src/hooks/useAuth'
import { UserItem } from './types'
import AddUserDrawer from './AddUserDrawer'
import { EditUserDialog, ChangePasswordDialog, EditUserForm } from './UserModals'
import { buildUserColumns } from './UsersTableColumns'
import { isUserAccessValid, toUserAccessValue } from './UserAccessFields'

const UsersView = () => {
  const { user: sessionUser, setUser } = useAuth()
  const [users, setUsers] = useState<UserItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'SUPER_ADMIN' | 'ADMIN' | 'OPERATOR'>('ALL')
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })

  const [addDrawerOpen, setAddDrawerOpen] = useState(false)

  const [editingUser, setEditingUser] = useState<UserItem | null>(null)
  const [editForm, setEditForm] = useState<EditUserForm>({
    name: '',
    email: '',
    role: 'OPERATOR',
    areas: [],
    isActive: true,
    permissions: []
  })
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false)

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

  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!editingUser) return
    if (editingUser.role !== 'SUPER_ADMIN' && !isUserAccessValid(editForm)) {
      toast.error('Asigná al menos un módulo al operador')

      return
    }
    setIsSubmittingEdit(true)
    try {
      const payload =
        editingUser.role === 'SUPER_ADMIN'
          ? {
              name: editForm.name,
              email: editForm.email
            }
          : editForm

      const res = await api.patch(`/users/${editingUser.id}`, payload)
      if (sessionUser?.id === editingUser.id) {
        const updatedSessionUser = {
          ...sessionUser,
          name: res.data?.name ?? editForm.name,
          fullName: res.data?.name ?? editForm.name,
          email: res.data?.email ?? editForm.email,
          permissions: Array.isArray(res.data?.permissions) ? res.data.permissions : sessionUser.permissions,
          areas: Array.isArray(res.data?.areas) && res.data.role === 'OPERATOR' ? res.data.areas : sessionUser.areas
        }
        setUser(updatedSessionUser)
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(authConfig.storageUserKeyName, JSON.stringify(updatedSessionUser))
          window.localStorage.setItem('userData', JSON.stringify(updatedSessionUser))
        }
      }
      toast.success(`Usuario ${editForm.name} actualizado`)
      setEditingUser(null)
      fetchUsers()
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Error al actualizar usuario')
    } finally {
      setIsSubmittingEdit(false)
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

  const openEditDialog = (row: UserItem) => {
    setEditingUser(row)
    setEditForm({
      name: row.name,
      email: row.email,
      ...toUserAccessValue(row.role, row.areas),
      isActive: row.isActive,
      permissions: row.permissions || []
    })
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
      <Grid item xs={12} sm={6} md={3}>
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
      <Grid item xs={12} sm={6} md={3}>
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
      <Grid item xs={12} sm={6} md={3}>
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
      <Grid item xs={12} sm={6} md={3}>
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

      <Grid item xs={12}>
        <Card>
          <CardHeader
            title='Gestión de Usuarios del Equipo'
            subheader='Administra operadores y administradores, asigna roles, módulos y contraseñas'
            action={
              <Button
                variant='contained'
                startIcon={<Icon icon='tabler:plus' />}
                onClick={() => setAddDrawerOpen(true)}
              >
                Nuevo Usuario
              </Button>
            }
          />
          <CardContent>
            <Grid container spacing={4}>
              <Grid item xs={12} sm={8}>
                <CustomTextField
                  fullWidth
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder='Buscar por nombre o correo electrónico...'
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position='start'>
                        <Icon icon='tabler:search' fontSize='1.125rem' />
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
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

      <AddUserDrawer open={addDrawerOpen} onClose={() => setAddDrawerOpen(false)} onSuccess={fetchUsers} />

      <EditUserDialog
        user={editingUser}
        currentUserId={sessionUser?.id}
        form={editForm}
        isSubmitting={isSubmittingEdit}
        onClose={() => setEditingUser(null)}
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
