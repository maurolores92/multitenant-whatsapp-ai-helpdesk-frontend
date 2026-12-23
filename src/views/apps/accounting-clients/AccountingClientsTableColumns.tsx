// ** MUI Imports
import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { GridColDef } from '@mui/x-data-grid'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'

// ** Subcomponents & Types
import AccountingClientSendStatusCell from './AccountingClientSendStatusCell'
import { AccountingClientItem, formatCounter, isConfirmedReading } from './types'
import { compareWithPreviousMonth, formatDifference, getAccountingClientStatus } from './accountingClientStatus'

interface ColumnHandlers {
  onToggleStatus: (client: AccountingClientItem) => void
  onToggleOptOut: (client: AccountingClientItem) => void
  onResetReply: (client: AccountingClientItem) => void
  onOpenCounters: (client: AccountingClientItem) => void
  onEdit: (client: AccountingClientItem) => void
  onDelete: (client: AccountingClientItem) => void
}

const formatDateTime = (value?: string | null) =>
  value
    ? new Date(value).toLocaleString('es-AR', {
        timeZone: 'America/Argentina/Buenos_Aires',
        hourCycle: 'h23',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : '—'

/** Una fecha de actividad con su ícono (enviado / respondió), para apilar dos en la misma celda. */
const ActivityLine = ({ icon, label, value }: { icon: string; label: string; value?: string | null }) => (
  <Tooltip title={label}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: value ? 'text.primary' : 'text.disabled' }}>
      <Icon icon={icon} fontSize='0.875rem' aria-label={label} />
      <Typography variant='caption' sx={{ color: 'inherit' }}>
        {formatDateTime(value)}
      </Typography>
    </Box>
  </Tooltip>
)

/** Columnas del listado de Clientes Contadores. */
export const buildAccountingClientColumns = ({
  onToggleStatus,
  onToggleOptOut,
  onResetReply,
  onOpenCounters,
  onEdit,
  onDelete
}: ColumnHandlers): GridColDef[] => [
  {
    flex: 0.22,
    minWidth: 200,
    field: 'name',
    display: 'flex',
    headerName: 'Cliente',
    renderCell: ({ row }: { row: AccountingClientItem }) => {
      const isMuted = !row.isActive || Boolean(row.optedOutAt)

      return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <Typography noWrap variant='body2' sx={{ fontWeight: 600, ...(isMuted && { color: 'text.disabled' }) }}>
            {row.name}
          </Typography>
          <Typography noWrap variant='caption' sx={{ color: isMuted ? 'text.disabled' : 'text.secondary' }}>
            {row.phone}
          </Typography>
        </Box>
      )
    }
  },
  { flex: 0.08, minWidth: 100, field: 'aiMessageCount', headerName: 'Mensajes', headerAlign: 'center', align: 'center' },
  { flex: 0.08, minWidth: 110, field: 'unansweredCount', headerName: 'Sin respuesta', headerAlign: 'center', align: 'center' },
  {
    flex: 0.16,
    minWidth: 190,
    field: 'lastAiMessageAt',
    display: 'flex',
    headerName: 'Último mensaje / respuesta',
    renderCell: ({ row }: { row: AccountingClientItem }) => (
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        <ActivityLine icon='tabler:send' label='Último mensaje enviado' value={row.lastAiMessageAt} />
        <ActivityLine icon='tabler:message-reply' label='Última respuesta del cliente' value={row.lastReplyAt} />
      </Box>
    )
  },
  {
    flex: 0.14,
    minWidth: 170,
    sortable: false,
    field: 'monthStatus',
    display: 'flex',
    headerAlign: 'center',
    align: 'center',
    headerName: 'Estado',
    renderCell: ({ row }: { row: AccountingClientItem }) => {
      const status = getAccountingClientStatus(row)

      // Foto o contador: se abre el panel de contadores. Sin dato: se puede volver a escribirle hoy.
      const action =
        status.key === 'media' || status.key === 'counter' || status.key === 'review'
          ? () => onOpenCounters(row)
          : status.key === 'no_data'
            ? () => onResetReply(row)
            : undefined

      const actionHint =
        status.key === 'no_data' ? ' · Clic para volver a escribirle desde el mensaje inicial' : ''

      return (
        <Tooltip title={`${status.hint}${actionHint}`}>
          <CustomChip
            rounded
            size='small'
            skin='light'
            color={status.color}
            label={status.label}
            icon={<Icon icon={status.icon} fontSize='1rem' />}
            onClick={action}
          />
        </Tooltip>
      )
    }
  },
  {
    flex: 0.13,
    minWidth: 150,
    sortable: false,
    field: 'counterReadings',
    display: 'flex',
    headerAlign: 'center',
    align: 'center',
    headerName: 'Contador',
    renderCell: ({ row }: { row: AccountingClientItem }) => {
      const readings = row.counterReadings ?? []
      const values = readings.filter(isConfirmedReading).map(reading => formatCounter(reading.value))
      const pending = readings.filter(reading => !isConfirmedReading(reading))
      const comparison = compareWithPreviousMonth(row.counterReadings, row.previousCounterReadings)
      const comparisonHint = comparison
        ? ` · Mes anterior: ${formatCounter(comparison.previousTotal)} (${formatDifference(comparison.difference)})`
        : ''

      return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {(values.length > 0 || pending.length === 0) && (
            <Tooltip
              title={
                values.length > 0
                  ? `Ver o corregir los contadores del mes${comparisonHint}`
                  : 'Cargar el contador a mano'
              }
            >
              <CustomChip
                rounded
                size='small'
                skin='light'
                color={values.length > 0 ? 'success' : 'warning'}
                label={values.length > 0 ? values.join(' · ') : 'Falta'}
                onClick={() => onOpenCounters(row)}
              />
            </Tooltip>
          )}
          {pending.length > 0 && (
            <Tooltip
              title={`Por revisar: ${pending.map(reading => formatCounter(reading.value)).join(' · ')}. Abrí el panel para confirmarlo`}
            >
              <CustomChip
                rounded
                size='small'
                skin='light'
                color='info'
                label={values.length > 0 ? `+${pending.length}` : formatCounter(pending[0].value) + ' ?'}
                icon={<Icon icon='tabler:eye-check' fontSize='1rem' />}
                onClick={() => onOpenCounters(row)}
              />
            </Tooltip>
          )}
          {comparison?.isLower && (
            <Tooltip
              title={`Es menor que el mes anterior (${formatCounter(comparison.previousTotal)}): revisá si está bien cargado`}
            >
              <Box component='span' sx={{ display: 'flex', color: 'error.main' }}>
                <Icon icon='tabler:alert-triangle' fontSize='1.125rem' />
              </Box>
            </Tooltip>
          )}
        </Box>
      )
    }
  },
  {
    flex: 0.09,
    minWidth: 130,
    sortable: false,
    field: 'isActive',
    display: 'flex',
    headerAlign: 'center',
    align: 'center',
    headerName: 'Envíos',
    renderCell: ({ row }: { row: AccountingClientItem }) => (
      <AccountingClientSendStatusCell client={row} onToggleStatus={onToggleStatus} />
    )
  },
  {
    flex: 0.1,
    minWidth: 130,
    sortable: false,
    field: 'actions',
    display: 'flex',
    headerAlign: 'center',
    align: 'center',
    headerName: 'Acciones',
    renderCell: ({ row }: { row: AccountingClientItem }) => (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
        <Tooltip title={row.optedOutAt ? 'Dar de alta' : 'Dar de baja (el cliente pidió no recibir mensajes)'}>
          <IconButton size='small' onClick={() => onToggleOptOut(row)}>
            <Icon icon={row.optedOutAt ? 'tabler:bell-check' : 'tabler:bell-off'} fontSize='1.25rem' />
          </IconButton>
        </Tooltip>
        <Tooltip title='Editar'>
          <IconButton size='small' onClick={() => onEdit(row)}>
            <Icon icon='tabler:edit' fontSize='1.25rem' />
          </IconButton>
        </Tooltip>
        <Tooltip title='Eliminar'>
          <IconButton size='small' color='error' onClick={() => onDelete(row)}>
            <Icon icon='tabler:trash' fontSize='1.25rem' />
          </IconButton>
        </Tooltip>
      </Box>
    )
  }
]
