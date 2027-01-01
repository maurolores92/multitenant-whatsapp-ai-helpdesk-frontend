// ** MUI Imports
import Grid from '@mui/material/Grid'

// ** Third Party Imports
import { Control, Controller, FieldErrors } from 'react-hook-form'

// ** Custom Components
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Types
import { MAX_SEND_DAYS, OutreachFormValues } from './types'

interface Props {
  control: Control<OutreachFormValues>
  errors: FieldErrors<OutreachFormValues>
}

type NumberField = 'firstSendDay' | 'sendDays'

const NUMBER_FIELDS: { name: NumberField; label: string; helper: string; max: number }[] = [
  {
    name: 'firstSendDay',
    label: 'Día de inicio',
    helper:
      'Día de cada mes en que empieza (1 a 31). Si cae fin de semana arranca el próximo lunes; en meses cortos se adelanta para entrar en el mes',
    max: 31
  },
  {
    name: 'sendDays',
    label: 'Días de envío (hábiles)',
    helper: 'Días hábiles seguidos (lunes a viernes): sábados y domingos se saltean y no consumen días',
    max: MAX_SEND_DAYS
  }
]

/** Programación de la campaña mensual: desde qué día y cuántos días hábiles. Las horas van en cada envío. */
const OutreachScheduleFields = ({ control, errors }: Props) => (
  <Grid container spacing={4}>
    {NUMBER_FIELDS.map(field => (
      <Grid size={{ xs: 12, sm: 6 }} key={field.name}>
        <Controller
          name={field.name}
          control={control}
          render={({ field: input }) => (
            <CustomTextField
              {...input}
              fullWidth
              type='number'
              label={field.label}
              slotProps={{ htmlInput: { min: 1, max: field.max } }}
              onChange={e => input.onChange(e.target.value === '' ? '' : Number(e.target.value))}
              error={Boolean(errors[field.name])}
              helperText={errors[field.name]?.message || field.helper}
            />
          )}
        />
      </Grid>
    ))}
  </Grid>
)

export default OutreachScheduleFields
