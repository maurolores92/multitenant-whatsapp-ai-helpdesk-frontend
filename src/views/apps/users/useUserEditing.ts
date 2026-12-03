// ** React Imports
import { useState, FormEvent } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** API & Helpers
import api from 'src/configs/api'
import authConfig from 'src/configs/auth'
import { useAuth } from 'src/hooks/useAuth'
import { UserItem } from './types'
import { EditUserForm } from './UserModals'
import {
  buildAccessPayload,
  hasAnyModuleEnabled,
  MISSING_MODULE_MESSAGE,
  normalizeAssignableRole,
  toEditablePermissions
} from './userAccessForm'

/** Edición de un usuario (datos, rol y permisos por módulo); si es el usuario en sesión, actualiza su sesión. */
export const useUserEditing = (onSaved: () => void) => {
  const { user: sessionUser, setUser } = useAuth()
  const [editingUser, setEditingUser] = useState<UserItem | null>(null)
  const [editForm, setEditForm] = useState<EditUserForm>({
    name: '',
    email: '',
    role: 'OPERATOR',
    isActive: true,
    permissions: []
  })
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false)

  const openEditDialog = (row: UserItem) => {
    setEditingUser(row)
    setEditForm({
      name: row.name,
      email: row.email,
      role: normalizeAssignableRole(row.role),
      isActive: row.isActive,
      permissions: toEditablePermissions(row.role, row.permissions, row.areas)
    })
  }

  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!editingUser) return
    if (editingUser.role !== 'SUPER_ADMIN' && !hasAnyModuleEnabled(editForm.role, editForm.permissions)) {
      toast.error(MISSING_MODULE_MESSAGE)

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
          : {
              name: editForm.name,
              email: editForm.email,
              isActive: editForm.isActive,
              ...buildAccessPayload(editForm.role, editForm.permissions)
            }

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
      onSaved()
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Error al actualizar usuario')
    } finally {
      setIsSubmittingEdit(false)
    }
  }

  return {
    editingUser,
    editForm,
    setEditForm,
    isSubmittingEdit,
    openEditDialog,
    closeEditDialog: () => setEditingUser(null),
    handleEditSubmit
  }
}
