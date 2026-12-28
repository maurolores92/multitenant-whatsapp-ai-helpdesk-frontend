// ** React Imports
import { useMemo, useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** API, Hooks & Types
import api from 'src/configs/api'
import { useRemoteData } from 'src/hooks/useRemoteData'
import { UserItem } from './types'

export type UserRoleFilter = 'ALL' | UserItem['role']

const NO_USERS: UserItem[] = []

const fetchUsers = async (): Promise<UserItem[]> => {
  try {
    const res = await api.get('/users')

    return Array.isArray(res.data) ? res.data : []
  } catch (error) {
    toast.error('Error al cargar el listado de usuarios')
    throw error
  }
}

const matchesUser = (user: UserItem, search: string, role: UserRoleFilter) => {
  const term = search.toLowerCase()
  const matchesSearch = user.name.toLowerCase().includes(term) || user.email.toLowerCase().includes(term)

  return matchesSearch && (role === 'ALL' || user.role === role)
}

/** Listado de usuarios del equipo: carga, filtros (búsqueda y rol), contadores y activación. */
export const useUsers = () => {
  const { data: users = NO_USERS, isLoading, reload: reloadUsers } = useRemoteData('users', fetchUsers)
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<UserRoleFilter>('ALL')

  const filteredUsers = useMemo(
    () => users.filter(user => matchesUser(user, searchQuery, roleFilter)),
    [users, searchQuery, roleFilter]
  )

  const counts = {
    total: users.length,
    active: users.filter(u => u.isActive).length,
    operators: users.filter(u => u.role === 'OPERATOR').length,
    admins: users.filter(u => u.role === 'ADMIN' || u.role === 'SUPER_ADMIN').length
  }

  const toggleStatus = async (user: UserItem) => {
    try {
      const res = await api.patch(`/users/${user.id}/toggle-status`)
      toast.success(`Usuario ${user.name} ${res.data.isActive ? 'activado' : 'inactivado'}`)
      reloadUsers()
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'No se pudo cambiar el estado')
    }
  }

  /** Elimina el usuario (el backend valida permisos, empresa y que no sea el último administrador). */
  const deleteUser = async (user: UserItem): Promise<boolean> => {
    try {
      await api.delete(`/users/${user.id}`)
      toast.success(`Usuario ${user.name} eliminado`)
      reloadUsers()

      return true
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'No se pudo eliminar el usuario')

      return false
    }
  }

  return {
    filteredUsers,
    counts,
    isLoading,
    reloadUsers,
    searchQuery,
    setSearchQuery,
    roleFilter,
    setRoleFilter,
    toggleStatus,
    deleteUser
  }
}
