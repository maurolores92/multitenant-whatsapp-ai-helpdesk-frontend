// ** React Imports
import { useState, FormEvent } from 'react'

// ** MUI Imports
import Dialog from '@mui/material/Dialog'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import InputAdornment from '@mui/material/InputAdornment'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** API, Helpers & Subcomponents
import api from 'src/configs/api'
import { AssignableRole } from 'src/configs/userAccess'
import UserRoleField from './UserRoleField'
import UserPermissionsSelector from './UserPermissionsSelector'
import { buildAccessPayload, defaultPermissionsFor, hasAnyModuleEnabled, MISSING_MODULE_MESSAGE } from './userAccessForm'

interface Props {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

const buildEmptyForm = () => ({
  name: '',
  email: '',
  password: '',
  role: 'OPERATOR' as AssignableRole,
  permissions: defaultPermissionsFor('OPERATOR')
})

/** Alta de usuario: datos, rol y permisos por módulo. */
const AddUserDialog = ({ open, onClose, onSuccess }: Props) => {
  const [form, setForm] = useState(buildEmptyForm)
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const close = () => !isSubmitting && onClose()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      toast.error('Por favor completa todos los campos requeridos')

      return
    }
    if (form.password.length < 6) {
      toast.error('La contraseña debe tener al menos 6 caracteres')

      return
    }
    if (!hasAnyModuleEnabled(form.role, form.permissions)) {
      toast.error(MISSING_MODULE_MESSAGE)

      return
    }

    setIsSubmitting(true)
    try {
      const { name, email, password } = form
      const res = await api.post('/users', { name, email, password, ...buildAccessPayload(form.role, form.permissions) })
      toast.success(`Usuario ${res.data.name} creado exitosamente`)
      setForm(buildEmptyForm())
      onClose()
      onSuccess()
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'No se pudo crear el usuario'
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onClose={close} maxWidth='sm' fullWidth>
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Nuevo Usuario</span>
          <IconButton size='small' aria-label='Cerrar' onClick={close}>
            <Icon icon='tabler:x' />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: '8px !important' }}>
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            Ingresa los datos para habilitar el acceso de un nuevo miembro del equipo.
          </Typography>
          <CustomTextField
            fullWidth
            required
            label='Nombre Completo'
            placeholder='Ej. Juan Pérez'
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
          />
          <CustomTextField
            fullWidth
            required
            type='email'
            label='Correo Electrónico'
            placeholder='juan@empresa.com'
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
          />
          <CustomTextField
            fullWidth
            required
            label='Contraseña Inicial'
            type={showPassword ? 'text' : 'password'}
            placeholder='Mínimo 6 caracteres'
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            slotProps={{ input: {
              endAdornment: (
                <InputAdornment position='end'>
                  <IconButton
                    size='small'
                    edge='end'
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <Icon icon={showPassword ? 'tabler:eye-off' : 'tabler:eye'} fontSize='1.125rem' />
                  </IconButton>
                </InputAdornment>
              )
            } }}
          />
          <UserRoleField
            role={form.role}
            disabled={isSubmitting}
            onChange={role => setForm({ ...form, role, permissions: defaultPermissionsFor(role) })}
          />
          <UserPermissionsSelector
            permissions={form.permissions}
            onChange={permissions => setForm({ ...form, permissions })}
            disabled={isSubmitting}
          />
        </DialogContent>
        <DialogActions sx={{ p: 4 }}>
          <Button variant='tonal' color='secondary' onClick={close} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type='submit' variant='contained' disabled={isSubmitting}>
            {isSubmitting ? 'Creando...' : 'Crear Usuario'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default AddUserDialog
