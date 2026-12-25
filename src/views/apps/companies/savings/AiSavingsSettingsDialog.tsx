// ** React Imports
import { useEffect } from 'react'

// ** MUI Imports
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import DialogTitle from '@mui/material/DialogTitle'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import InputAdornment from '@mui/material/InputAdornment'
import CircularProgress from '@mui/material/CircularProgress'

// ** Third Party Imports
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

// ** Custom Components
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Local
import { savingsSchema } from './savingsSchema'
import { useAiSavingsSettings } from './useAiSavingsSettings'
import { AiSavingsFormValues, SavingsTaskSetting, toFormValues } from './types'

const AREA_LABELS: Record<SavingsTaskSetting['area'], string> = {
  TECHNICAL_SERVICE: 'Soporte Técnico',
  ACCOUNTING: 'Contadores'
}

const EMPTY_VALUES: AiSavingsFormValues = { hourlyCost: 0, workStart: '08:00', workEnd: '18:00', tasks: [] }

interface Props {
  open: boolean
  onClose: () => void
}

/**
 * Configuración del cálculo de "horas ahorradas por la IA" de la empresa (solo superadmin):
 * costo de la hora de un operador, horario laboral y minutos que lleva cada tarea a mano.
 */
const AiSavingsSettingsDialog = ({ open, onClose }: Props) => {
  const { settings, isLoading, save } = useAiSavingsSettings(open)

  const {
    control,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<AiSavingsFormValues>({ defaultValues: EMPTY_VALUES, resolver: yupResolver(savingsSchema) })

  useEffect(() => {
    if (open && settings) reset(toFormValues(settings))
  }, [open, settings, reset])

  const submit = async (values: AiSavingsFormValues) => {
    if (await save(values)) onClose()
  }

  const tasks = settings?.tasks ?? []
  const areas = (Object.keys(AREA_LABELS) as SavingsTaskSetting['area'][]).filter(area => tasks.some(task => task.area === area))

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='sm'>
      <form noValidate onSubmit={handleSubmit(submit)}>
        <DialogTitle>Ahorro de la IA</DialogTitle>
        <DialogContent>
          {isLoading && !settings ? (
            <CircularProgress sx={{ display: 'block', mx: 'auto', my: 6 }} />
          ) : (
            <Grid container spacing={4}>
              <Grid size={12}>
                <Typography variant='body2' color='text.secondary'>
                  Con estos valores se estiman las horas y el dinero que la IA le ahorra a la empresa. Las empresas ven el
                  resultado en sus dashboards, pero no el costo por hora ni los minutos de cada tarea.
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <Controller
                  name='hourlyCost'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      type='number'
                      label='Costo de una hora de operador'
                      error={Boolean(errors.hourlyCost)}
                      helperText={errors.hourlyCost?.message ?? 'En 0 no se muestra el ahorro en pesos'}
                      slotProps={{
                        input: { startAdornment: <InputAdornment position='start'>$</InputAdornment> },
                        htmlInput: { min: 0, step: 1 }
                      }}
                    />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <Controller
                  name='workStart'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      type='time'
                      label='Inicio de jornada'
                      error={Boolean(errors.workStart)}
                      helperText={errors.workStart?.message ?? 'Lunes a viernes'}
                    />
                  )}
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <Controller
                  name='workEnd'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      type='time'
                      label='Fin de jornada'
                      error={Boolean(errors.workEnd)}
                      helperText={errors.workEnd?.message}
                    />
                  )}
                />
              </Grid>

              {areas.map(area => (
                <Grid key={area} size={12}>
                  <Divider sx={{ mb: 3 }} />
                  <Typography variant='subtitle1' sx={{ mb: 3, fontWeight: 500 }}>
                    Minutos por tarea · {AREA_LABELS[area]}
                  </Typography>
                  <Grid container spacing={3}>
                    {tasks.map((task, index) =>
                      task.area === area ? (
                        <Grid key={task.key} size={12}>
                          <Controller
                            name={`tasks.${index}.minutes`}
                            control={control}
                            render={({ field }) => (
                              <CustomTextField
                                {...field}
                                fullWidth
                                type='number'
                                label={task.label}
                                error={Boolean(errors.tasks?.[index]?.minutes)}
                                helperText={
                                  errors.tasks?.[index]?.minutes?.message ?? `Valor sugerido: ${task.defaultMinutes} min`
                                }
                                slotProps={{
                                  input: { endAdornment: <InputAdornment position='end'>min</InputAdornment> },
                                  htmlInput: { min: 0, step: 0.5 }
                                }}
                              />
                            )}
                          />
                        </Grid>
                      ) : null
                    )}
                  </Grid>
                </Grid>
              ))}
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button variant='tonal' color='secondary' onClick={onClose}>
            Cancelar
          </Button>
          <Button type='submit' variant='contained' disabled={isSubmitting || !settings}>
            Guardar
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default AiSavingsSettingsDialog
