// ** React Imports
import { FormEvent, useState } from 'react'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** API & Types
import api from 'src/configs/api'
import { UserItem } from './types'

const MIN_PASSWORD_LENGTH = 6

/** Cambio de contraseña de un usuario desde el listado (modal con confirmación). */
export const useUserPasswordChange = () => {
  const [passwordUser, setPasswordUser] = useState<UserItem | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const openPasswordDialog = (user: UserItem) => {
    setPasswordUser(user)
    setNewPassword('')
    setConfirmPassword('')
  }

  const closePasswordDialog = () => setPasswordUser(null)

  const toggleShowPassword = () => setShowPassword(current => !current)

  const submitPassword = async (e: FormEvent) => {
    e.preventDefault()
    if (!passwordUser) return
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      toast.error(`La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`)

      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('Las contraseñas no coinciden')

      return
    }
    setIsSubmitting(true)
    try {
      await api.patch(`/users/${passwordUser.id}/password`, { newPassword })
      toast.success(`Contraseña actualizada para ${passwordUser.name}`)
      setPasswordUser(null)
      setNewPassword('')
      setConfirmPassword('')
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'No se pudo actualizar la contraseña')
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    passwordUser,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    toggleShowPassword,
    isSubmitting,
    openPasswordDialog,
    closePasswordDialog,
    submitPassword
  }
}
