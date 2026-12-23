// ** MUI Imports
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import FormHelperText from '@mui/material/FormHelperText'

// ** Third Party Imports
import { Control, Controller, FieldErrors } from 'react-hook-form'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Types
import { MAX_SEND_DAYS, MAX_SEND_TIMES, OutreachFormValues } from './types'

interface Props {
  control: Control<OutreachFormValues>
  errors: FieldErrors<OutreachFormValues>
}

type NumberField = 'firstSendDay' | 'sendDays'

const NUMBER_FIELDS: { name: NumberField; label: string; helper: string; max: number }[] = [
  { name: 'firstSendDay', label: 'Día de inicio', helper: 'Día de cada mes en que empieza (1 a 28)', max: 28 },
  { name: 'sendDays', label: 'Días de envío', helper: 'Días en que se puede enviar; los mensajes avanzan de a uno por horario', max: MAX_SEND_DAYS }
]

const sendTimesErrorMessage = (errors: FieldErrors<OutreachFormValues>) => {
  const fieldError = errors.sendTimes
  if (!fieldError) return ''
  if (fieldError.message) return fieldError.message
  const itemErrors = Array.isArray(fieldError) ? fieldError : []

  return itemErrors.find(item => item?.message)?.message ?? ''
}

/** Programación de la campaña mensual (hora argentina): desde qué día, cuántos días y a qué horas. */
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
    <Grid size={12}>
      <Typography variant='body2' sx={{ fontWeight: 600, mb: 2 }}>
        Horarios de envío de cada día
      </Typography>
      <Controller
        name='sendTimes'
        control={control}
        render={({ field }) => {
          const times = field.value ?? []
          const updateAt = (index: number, value: string) => field.onChange(times.map((t, i) => (i === index ? value : t)))

          return (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 3 }}>
              {times.map((time, index) => (
                <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CustomTextField
                    type='time'
                    value={time}
                    onChange={e => updateAt(index, e.target.value)}
                    slotProps={{ htmlInput: { 'aria-label': `Horario ${index + 1}` } }}
                    sx={{ width: 130 }}
                  />
                  <IconButton
                    size='small'
                    aria-label={`Quitar horario ${index + 1}`}
                    disabled={times.length === 1}
                    onClick={() => field.onChange(times.filter((_, i) => i !== index))}
                  >
                    <Icon icon='tabler:x' fontSize='1rem' />
                  </IconButton>
                </Box>
              ))}
              <Button
                size='small'
                variant='tonal'
                startIcon={<Icon icon='tabler:plus' />}
                disabled={times.length >= MAX_SEND_TIMES}
                onClick={() => field.onChange([...times, '12:00'])}
              >
                Agregar horario
              </Button>
            </Box>
          )
        }}
      />
      <FormHelperText error={Boolean(errors.sendTimes)}>
        {sendTimesErrorMessage(errors) ||
          'Hora de Argentina. Cada horario envía el mensaje siguiente a quien todavía no respondió (ej: 09:00 inicial, 13:00 insistencia 1, 17:00 insistencia 2).'}
      </FormHelperText>
    </Grid>
  </Grid>
)

export default OutreachScheduleFields
