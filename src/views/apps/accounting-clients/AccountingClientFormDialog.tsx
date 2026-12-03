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
import { AccountingClientFormValues, AccountingClientItem } from './types'

const schema = yup.object({
  name: yup.string().trim().required('El nombre es obligatorio').max(150, 'Máximo 150 caracteres'),
  phone: yup
    .string()
    .trim()
    .required('El teléfono es obligatorio')
    .test('phone-digits', 'Ingresá un celular válido (ej. 11 1234-5678)', value => (value ?? '').replace(/\D/g, '').length >= 10),
  notes: yup.string().trim().max(1000, 'Máximo 1000 caracteres').default('')
})

const EMPTY_VALUES: AccountingClientFormValues = { name: '', phone: '', notes: '' }

interface Props {
  open: boolean
  client: AccountingClientItem | null
  onClose: () => void
  onSubmit: (values: AccountingClientFormValues) => Promise<boolean>
}

/** Alta y edición de un Cliente Contador. */
const AccountingClientFormDialog = ({ open, client, onClose, onSubmit }: Props) => {
  const {
    control,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<AccountingClientFormValues>({ defaultValues: EMPTY_VALUES, resolver: yupResolver(schema) })

  useEffect(() => {
    if (!open) return
    reset(client ? { name: client.name, phone: client.phone, notes: client.notes ?? '' } : EMPTY_VALUES)
  }, [open, client, reset])

  const submit = async (values: AccountingClientFormValues) => {
    const ok = await onSubmit(values)
    if (ok) onClose()
  }

  return (
    <Dialog open={open} onClose={() => !isSubmitting && onClose()} maxWidth='sm' fullWidth>
      <form noValidate onSubmit={handleSubmit(submit)}>
        <DialogTitle>{client ? 'Editar cliente' : 'Nuevo cliente'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 4, pt: '8px !important' }}>
          <Controller
            name='name'
            control={control}
            render={({ field }) => (
              <CustomTextField
                {...field}
                fullWidth
                autoFocus
                label='Nombre del cliente'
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
                label='Teléfono (WhatsApp)'
                placeholder='11 1234-5678'
                error={Boolean(errors.phone)}
                helperText={errors.phone?.message || 'Se guarda en formato WhatsApp (+549...)'}
              />
            )}
          />
          <Controller
            name='notes'
            control={control}
            render={({ field }) => (
              <CustomTextField
                {...field}
                fullWidth
                multiline
                rows={3}
                label='Notas'
                error={Boolean(errors.notes)}
                helperText={errors.notes?.message}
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

export default AccountingClientFormDialog
