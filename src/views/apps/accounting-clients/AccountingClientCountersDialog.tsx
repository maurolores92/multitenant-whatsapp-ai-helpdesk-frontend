// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'
import List from '@mui/material/List'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import Tooltip from '@mui/material/Tooltip'
import ListItem from '@mui/material/ListItem'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import DialogTitle from '@mui/material/DialogTitle'
import ListItemText from '@mui/material/ListItemText'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Subcomponents & Types
import AccountingClientMediaPanel from './AccountingClientMediaPanel'
import { AccountingClientItem, AccountingCounterReading, formatCounter } from './types'
import { compareWithPreviousMonth, formatDifference } from './accountingClientStatus'

interface Props {
  client: AccountingClientItem
  onClose: () => void
  onAdd: (clientId: string, value: number) => Promise<AccountingCounterReading[] | null>
  onRemove: (clientId: string, readingId: string) => Promise<AccountingCounterReading[] | null>
}

const COUNTER_INPUT = /^\d{1,9}$/

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
    hourCycle: 'h23',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })

/**
 * Contadores del mes de un Cliente Contador: los que mandó por WhatsApp y los cargados a mano
 * (ej. mandó una foto). Con el primero del mes ya no se le escribe; si se borran todos, vuelve a recibir mensajes.
 */
const AccountingClientCountersDialog = ({ client, onClose, onAdd, onRemove }: Props) => {
  const [readings, setReadings] = useState<AccountingCounterReading[]>(client.counterReadings ?? [])
  const [input, setInput] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const digits = input.replace(/[.\s]/g, '')
  const isValid = COUNTER_INPUT.test(digits)
  const previous = client.previousCounterReadings ?? []
  const comparison = compareWithPreviousMonth(readings, previous)

  const run = async (action: () => Promise<AccountingCounterReading[] | null>) => {
    setIsSaving(true)
    const updated = await action()
    setIsSaving(false)
    if (updated) setReadings(updated)

    return Boolean(updated)
  }

  const handleAdd = async () => {
    if (!isValid) return
    if (await run(() => onAdd(client.id, Number(digits)))) setInput('')
  }

  return (
    <Dialog open onClose={() => !isSaving && onClose()} maxWidth='sm' fullWidth>
      <DialogTitle>Contadores de {client.name}</DialogTitle>
      <DialogContent>
        <Typography variant='body2' sx={{ color: 'text.secondary', mb: 3 }}>
          Los que manda por WhatsApp se cargan solos. Si mandó una foto, cargá el número acá. Con el primer contador del
          mes ya no se le escribe; si borrás todos, vuelve a recibir los mensajes.
        </Typography>

        <AccountingClientMediaPanel clientId={client.id} />

        {readings.length === 0 ? (
          <Typography variant='body2' sx={{ mb: 3 }}>
            Todavía no mandó el contador este mes.
          </Typography>
        ) : (
          <List dense sx={{ mb: 3 }}>
            {readings.map(reading => (
              <ListItem
                key={reading.id}
                disableGutters
                secondaryAction={
                  <Tooltip title='Borrar (cargado por error)'>
                    <IconButton
                      edge='end'
                      size='small'
                      color='error'
                      disabled={isSaving}
                      aria-label={`Borrar contador ${formatCounter(reading.value)}`}
                      onClick={() => run(() => onRemove(client.id, reading.id))}
                    >
                      <Icon icon='tabler:trash' fontSize='1.125rem' />
                    </IconButton>
                  </Tooltip>
                }
              >
                <ListItemText
                  primary={formatCounter(reading.value)}
                  secondary={`${reading.source === 'WHATSAPP' ? 'Por WhatsApp' : 'Cargado a mano'} · ${formatDateTime(reading.createdAt)}`}
                />
              </ListItem>
            ))}
          </List>
        )}

        {previous.length > 0 && (
          <Typography variant='body2' sx={{ color: 'text.secondary', mb: comparison?.isLower ? 2 : 3 }}>
            Mes anterior: {previous.map(reading => formatCounter(reading.value)).join(' · ')}
            {comparison && ` · Diferencia: ${formatDifference(comparison.difference)}`}
          </Typography>
        )}
        {comparison?.isLower && (
          <Alert severity='warning' sx={{ mb: 3 }}>
            El total de este mes es menor que el del mes anterior ({formatCounter(comparison.previousTotal)}). Revisá
            si el número está bien o si falta el contador de alguna máquina.
          </Alert>
        )}

        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
          <CustomTextField
            fullWidth
            label='Agregar contador'
            placeholder='Ej: 45320'
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
            error={input !== '' && !isValid}
            helperText={input !== '' && !isValid ? 'Solo números, hasta 9 cifras' : undefined}
            slotProps={{ htmlInput: { inputMode: 'numeric' } }}
          />
          <Button variant='contained' sx={{ mt: 4.5 }} disabled={isSaving || !isValid} onClick={handleAdd}>
            Agregar
          </Button>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button color='secondary' disabled={isSaving} onClick={onClose}>
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AccountingClientCountersDialog
