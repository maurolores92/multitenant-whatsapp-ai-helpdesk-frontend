// ** React Imports
import { FormEvent, useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Button from '@mui/material/Button'
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Hooks & Helpers
import { useHolidays } from './useHolidays'
import { formatHolidayDate, todayInArgentina } from './holidayDate'

const EMPTY_FORM = { date: '', name: '' }

interface Props {
  tenantId: string
  area?: string
}

/** Feriados de la empresa: esos días la IA informa que no hay atención, sin tocar las reglas. */
const HolidaysPanel = ({ tenantId, area }: Props) => {
  const { holidays, isLoading, isSaving, addHoliday, removeHoliday } = useHolidays(tenantId, area)
  const [form, setForm] = useState(EMPTY_FORM)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const wasAdded = await addHoliday({ date: form.date, name: form.name.trim() })
    if (wasAdded) setForm(EMPTY_FORM)
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Alert severity='info'>
        La empresa atiende de lunes a viernes de 8:00 a 18:00 hs. Los días que cargues acá, la IA le avisa al cliente que
        es feriado y toma la consulta igual, como fuera de horario.
      </Alert>

      <Box component='form' onSubmit={handleSubmit} sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <CustomTextField
          type='date'
          label='Fecha'
          value={form.date}
          onChange={e => setForm({ ...form, date: e.target.value })}
          slotProps={{ htmlInput: { min: todayInArgentina() }, inputLabel: { shrink: true } }}
          sx={{ minWidth: 180 }}
        />
        <CustomTextField
          label='Nombre'
          placeholder='Ej: Año Nuevo'
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
          slotProps={{ htmlInput: { maxLength: 80 } }}
          sx={{ flex: 1, minWidth: 220 }}
        />
        <Button
          type='submit'
          variant='contained'
          startIcon={<Icon icon='tabler:plus' />}
          disabled={isSaving || !form.date || !form.name.trim()}
        >
          Agregar feriado
        </Button>
      </Box>

      <Stack spacing={2}>
        {holidays.length === 0 && (
          <Typography variant='body2' sx={{ color: 'text.secondary', textAlign: 'center', py: 4 }}>
            {isLoading ? 'Cargando feriados...' : 'No hay próximos feriados cargados.'}
          </Typography>
        )}
        {holidays.map(holiday => (
          <Paper
            key={holiday.id}
            variant='outlined'
            sx={{ p: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}
          >
            <Box>
              <Typography variant='body2' sx={{ fontWeight: 700 }}>
                {holiday.name}
              </Typography>
              <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                {formatHolidayDate(holiday.date)}
              </Typography>
            </Box>
            <Tooltip title='Quitar feriado'>
              <span>
                <IconButton
                  size='small'
                  color='error'
                  aria-label={`Quitar ${holiday.name}`}
                  disabled={isSaving}
                  onClick={() => removeHoliday(holiday)}
                >
                  <Icon icon='tabler:trash' fontSize='1.125rem' />
                </IconButton>
              </span>
            </Tooltip>
          </Paper>
        ))}
      </Stack>
    </Box>
  )
}

export default HolidaysPanel
