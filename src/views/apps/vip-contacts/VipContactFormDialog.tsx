// ** React Imports
import { useEffect } from 'react'

// ** MUI Imports
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'

// ** Third Party Imports
import * as yup from 'yup'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

// ** Custom Components
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Types
import { VipContactFormValues, VipContactItem } from './types'

const schema = yup.object({
  name: yup.string().trim().required('El nombre es obligatorio').max(150, 'Máximo 150 caracteres'),
  phone: yup
    .string()
    .trim()
    .required('El teléfono es obligatorio')
    .test('phone-digits', 'Ingresá un celular válido (ej. 11 1234-5678)', value => (value ?? '').replace(/\D/g, '').length >= 10)
})

const EMPTY_VALUES: VipContactFormValues = { name: '', phone: '' }

interface Props {
  open: boolean
  contact: VipContactItem | null
  onClose: () => void
  onSubmit: (values: VipContactFormValues) => Promise<boolean>
}

/** Alta y edición de un Cliente VIP. */
const VipContactFormDialog = ({ open, contact, onClose, onSubmit }: Props) => {
  const {
    control,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<VipContactFormValues>({ defaultValues: EMPTY_VALUES, resolver: yupResolver(schema) })

  useEffect(() => {
    if (!open) return
    reset(contact ? { name: contact.name, phone: contact.phone } : EMPTY_VALUES)
  }, [open, contact, reset])

  const submit = async (values: VipContactFormValues) => {
    const ok = await onSubmit(values)
    if (ok) onClose()
  }

  return (
    <Dialog open={open} onClose={() => !isSubmitting && onClose()} maxWidth='sm' fullWidth>
      <form noValidate onSubmit={handleSubmit(submit)}>
        <DialogTitle>{contact ? 'Editar Cliente VIP' : 'Nuevo Cliente VIP'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 4, pt: '8px !important' }}>
          <Controller
            name='name'
            control={control}
            render={({ field }) => (
              <CustomTextField
                {...field}
                fullWidth
                autoFocus
                label='Nombre'
                error={Boolean(errors.name)}
                helperText={errors.name?.message}
              />
            )}
          />
          <Controller
            name='phone'
            control={control}
            render={({ field }) => (
              <CustomTextField
                {...field}
                fullWidth
                type='tel'
                label='Teléfono (WhatsApp)'
                placeholder='11 1234-5678'
                error={Boolean(errors.phone)}
                helperText={errors.phone?.message || 'Se guarda en formato WhatsApp (+549...)'}
              />
            )}
          />
        </DialogContent>
        <DialogActions>
          <Button color='secondary' disabled={isSubmitting} onClick={onClose}>
            Cancelar
          </Button>
          <Button type='submit' variant='contained' disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default VipContactFormDialog
