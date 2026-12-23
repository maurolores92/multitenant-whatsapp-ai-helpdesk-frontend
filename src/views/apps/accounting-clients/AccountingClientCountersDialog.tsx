// ** React Imports
import { useRef, useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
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
import Stack from '@mui/material/Stack'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Subcomponents & Types
import AccountingClientMessagesPanel from './AccountingClientMessagesPanel'
import {
  AccountingClientItem,
  AccountingCounterReading,
  COUNTER_SOURCE_LABEL,
  formatCounter,
  isConfirmedReading
} from './types'
import { compareWithPreviousMonth, formatDifference } from './accountingClientStatus'

interface Props {
  client: AccountingClientItem
  onClose: () => void
  onAdd: (clientId: string, value: number) => Promise<AccountingCounterReading[] | null>
  onRemove: (clientId: string, readingId: string) => Promise<AccountingCounterReading[] | null>
  onConfirm: (clientId: string, readingId: string) => Promise<AccountingCounterReading[] | null>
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
const AccountingClientCountersDialog = ({ client, onClose, onAdd, onRemove, onConfirm }: Props) => {
  const [readings, setReadings] = useState<AccountingCounterReading[]>(client.counterReadings ?? [])
  const [input, setInput] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  // Número tomado de un mensaje del cliente: queda listo para revisar y agregar
  const pickCounter = (value: number) => {
    setInput(String(value))
    inputRef.current?.focus()
  }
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
    <Dialog open onClose={() => !isSaving && onClose()} maxWidth='md' fullWidth>
      <DialogTitle>Contadores de {client.name}</DialogTitle>
      <DialogContent>
        <Typography variant='body2' sx={{ color: 'text.secondary', mb: 3 }}>
          Los que manda por WhatsApp se cargan solos. Si mandó una foto, la IA intenta leer el número y lo deja para
          que lo confirmes; si no, tocá el número en sus mensajes o cargalo acá. Los dudosos (menores que el anterior,
          por ejemplo) también esperan tu confirmación. Con el primer contador confirmado del mes ya no se le escribe.
        </Typography>

        <Grid container spacing={6}>
          <Grid size={{ xs: 12, md: 6 }}>
            <AccountingClientMessagesPanel clientId={client.id} onPickCounter={pickCounter} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant='subtitle2' sx={{ mb: 2 }}>
              Contadores de este mes
            </Typography>
            {readings.length === 0 ? (
              <Typography variant='body2' sx={{ mb: 3 }}>
                Todavía no mandó el contador este mes.
              </Typography>
            ) : (
              <List dense sx={{ mb: 3 }}>
                {readings.map(reading => {
                  const isPending = !isConfirmedReading(reading)

                  return (
                    <ListItem
                      key={reading.id}
                      disableGutters
                      sx={isPending ? { pr: 22 } : undefined}
                      secondaryAction={
                        <Stack direction='row' spacing={1} sx={{ alignItems: 'center' }}>
                          {isPending && (
                            <Button
                              size='small'
                              variant='contained'
                              color='success'
                              disabled={isSaving}
                              startIcon={<Icon icon='tabler:check' />}
                              onClick={() => run(() => onConfirm(client.id, reading.id))}
                            >
                              Confirmar
                            </Button>
                          )}
                          <Tooltip title={isPending ? 'Descartar' : 'Borrar (cargado por error)'}>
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
                        </Stack>
                      }
                    >
                      <ListItemText
                        primary={
                          <Box component='span' sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            {formatCounter(reading.value)}
                            {isPending && <CustomChip rounded size='small' skin='light' color='info' label='Por revisar' />}
                          </Box>
                        }
                        secondary={
                          <>
                            {`${COUNTER_SOURCE_LABEL[reading.source]} · ${formatDateTime(reading.createdAt)}`}
                            {isPending && reading.reviewReason && (
                              <Box component='span' sx={{ display: 'block', color: 'info.main' }}>
                                {reading.reviewReason}
                              </Box>
                            )}
                          </>
                        }
                      />
                    </ListItem>
                  )
                })}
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
                inputRef={inputRef}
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
          </Grid>
        </Grid>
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
