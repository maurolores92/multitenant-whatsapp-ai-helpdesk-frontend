// ** MUI Imports
import Box from '@mui/material/Box'
import Table from '@mui/material/Table'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import TableRow from '@mui/material/TableRow'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import Typography from '@mui/material/Typography'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'

// ** Helpers & Types
import { formatDecimal, formatHours, formatMoney } from '../dashboardFormatters'
import { AiImpactSummary, IMPACT_AREA_META, minutesToTime, ModuleImpact } from './types'

interface Props {
  open: boolean
  onClose: () => void
  modules: ModuleImpact[]
  settings: AiImpactSummary['settings']
}

/**
 * "¿Cómo se calcula?": cada tarea que hizo el sistema, cuántas veces y cuántos minutos le habría llevado
 * a una persona. Es lo que hace creíble el número de horas ahorradas.
 */
const SavingsBreakdownDialog = ({ open, onClose, modules, settings }: Props) => (
  <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
    <DialogTitle>¿Cómo se calculan las horas ahorradas?</DialogTitle>
    <DialogContent>
      <Typography variant='body2' sx={{ color: 'text.secondary', mb: 4 }}>
        Cada tarea que hizo el sistema en el período vale los minutos que le llevaría hacerla a una persona del equipo.
        Se suman todas y se pasan a horas
        {settings.hasMoney && settings.hourlyCost
          ? `; el ahorro en pesos usa un costo de ${formatMoney(settings.hourlyCost)} por hora de operador`
          : ''}
        . Es una estimación con tiempos de referencia, no un registro de horas.
      </Typography>

      {modules.map(module => (
        <Box key={module.area} sx={{ mb: 5 }}>
          <Typography variant='subtitle1' sx={{ fontWeight: 600, mb: 1 }}>
            {IMPACT_AREA_META[module.area].label}
          </Typography>
          <Table size='small'>
            <TableHead>
              <TableRow>
                <TableCell>Tarea</TableCell>
                <TableCell align='right'>Cantidad</TableCell>
                <TableCell align='right'>Min. por tarea</TableCell>
                <TableCell align='right'>Minutos</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {module.current.items.map(item => (
                <TableRow key={item.key}>
                  <TableCell>{item.label}</TableCell>
                  <TableCell align='right'>{item.count.toLocaleString('es-AR')}</TableCell>
                  <TableCell align='right'>{formatDecimal(item.minutesPerTask)}</TableCell>
                  <TableCell align='right'>{formatDecimal(item.totalMinutes)}</TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={3} sx={{ fontWeight: 600 }}>
                  Total
                </TableCell>
                <TableCell align='right' sx={{ fontWeight: 600 }}>
                  {formatHours(module.current.hours)}
                  {module.current.money !== null ? ` · ${formatMoney(module.current.money)}` : ''}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Box>
      ))}

      <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block' }}>
        Fuera de horario: de lunes a viernes antes de las {minutesToTime(settings.workStartMinutes)} o desde las{' '}
        {minutesToTime(settings.workEndMinutes)}, sábados y domingos (hora de Argentina; no contempla feriados).
      </Typography>
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>Cerrar</Button>
    </DialogActions>
  </Dialog>
)

export default SavingsBreakdownDialog
