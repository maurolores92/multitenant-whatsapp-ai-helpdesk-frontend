// ** MUI Imports
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import Divider from '@mui/material/Divider'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import DialogTitle from '@mui/material/DialogTitle'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'

// ** Third Party Imports
import { Controller, useForm, useWatch } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

// ** Custom Components
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Helpers & Types
import { formatAmount } from 'src/views/apps/collections/debtorFormatters'
import { CollectionVisit, CollectionVisitFormValues } from './types'
import { visitFormSchema } from './visitFormSchema'
import { PAYMENT_METHOD_OPTIONS, VISIT_STATUS_OPTIONS, toVisitFormValues } from './visitFormatters'

interface Props {
  visit: CollectionVisit | null
  isSaving: boolean
  onClose: () => void
  onSubmit: (values: CollectionVisitFormValues) => Promise<boolean>
}

type FieldName = keyof CollectionVisitFormValues

/**
 * Gestión de una visita de cobro: quién va a cobrar, reprogramarla o cerrarla con su resultado.
 * Se monta de nuevo con cada visita (key), así que los valores iniciales salen de la visita abierta.
 */
const CollectionVisitDialog = ({ visit, isSaving, onClose, onSubmit }: Props) => {
  const {
    control,
    handleSubmit,
    formState: { errors }
  } = useForm<CollectionVisitFormValues>({
    defaultValues: visit ? toVisitFormValues(visit) : undefined,
    resolver: yupResolver(visitFormSchema)
  })
  const status = useWatch({ control, name: 'status' })
  const closing = status !== 'SCHEDULED'

  const submit = async (values: CollectionVisitFormValues) => {
    if (await onSubmit(values)) onClose()
  }

  const textField = (name: FieldName, label: string, props: Record<string, unknown> = {}) => (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <CustomTextField
          {...field}
          {...props}
          value={field.value ?? ''}
          fullWidth
          label={label}
          error={Boolean(errors[name])}
          helperText={errors[name]?.message}
        />
      )}
    />
  )

  return (
    <Dialog open={Boolean(visit)} onClose={() => !isSaving && onClose()} maxWidth='md' fullWidth>
      <form noValidate onSubmit={handleSubmit(submit)}>
        <DialogTitle>
          Visita de cobro: {visit?.businessName}
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            ID {visit?.clientCode}
            {visit ? ` · Acordado: ${formatAmount(visit.amount)}` : ''}
            {visit?.createdByAi ? ' · Coordinada por la IA' : ''}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={4} sx={{ pt: 1 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              {textField('status', 'Estado', {
                select: true,
                children: VISIT_STATUS_OPTIONS.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))
              })}
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              {textField('collectorName', 'Quién va a cobrar', { placeholder: 'Nombre del cobrador' })}
            </Grid>

            <Grid size={{ xs: 12, sm: 4 }}>{textField('scheduledDate', 'Día', { type: 'date' })}</Grid>
            <Grid size={{ xs: 6, sm: 4 }}>{textField('timeFrom', 'Desde', { type: 'time' })}</Grid>
            <Grid size={{ xs: 6, sm: 4 }}>{textField('timeTo', 'Hasta', { type: 'time' })}</Grid>

            <Grid size={12}>{textField('address', 'Domicilio')}</Grid>
            <Grid size={{ xs: 12, sm: 6 }}>{textField('contactName', 'Quién atiende')}</Grid>
            <Grid size={{ xs: 12, sm: 6 }}>{textField('contactPhone', 'Teléfono de contacto')}</Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              {textField('paymentMethod', 'Forma de pago', {
                select: true,
                children: PAYMENT_METHOD_OPTIONS.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))
              })}
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              {textField('amount', 'Monto a cobrar', {
                type: 'number',
                slotProps: { htmlInput: { min: 0, step: 0.01 } }
              })}
            </Grid>
            <Grid size={12}>{textField('notes', 'Notas de la coordinación', { multiline: true, minRows: 2 })}</Grid>

            {closing && (
              <>
                <Grid size={12}>
                  <Divider textAlign='left'>
                    <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                      Resultado de la visita
                    </Typography>
                  </Divider>
                </Grid>
                {status === 'COLLECTED' && (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    {textField('collectedAmount', 'Monto cobrado', {
                      type: 'number',
                      placeholder: 'Si se deja vacío, el monto acordado',
                      slotProps: { htmlInput: { min: 0, step: 0.01 } }
                    })}
                  </Grid>
                )}
                <Grid size={12}>
                  {textField('resultNotes', 'Observaciones del resultado', { multiline: true, minRows: 2 })}
                </Grid>
              </>
            )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button variant='tonal' color='secondary' onClick={onClose} disabled={isSaving}>
            Cancelar
          </Button>
          <Button type='submit' variant='contained' disabled={isSaving}>
            Guardar
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default CollectionVisitDialog
