// ** MUI Imports
import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'

// ** Custom Components
import Icon from 'src/@core/components/icon'

// ** Types
import { MessageDeliveryStatus } from './types'

/** Azul de "leído" de WhatsApp: se distingue tanto sobre la burbuja del operador como sobre la de la IA. */
const READ_COLOR = '#34B7F1'

const STATUS_META: Record<MessageDeliveryStatus, { icon: string; label: string }> = {
  SENT: { icon: 'tabler:check', label: 'Enviado' },
  DELIVERED: { icon: 'tabler:checks', label: 'Entregado en el teléfono del cliente' },
  READ: { icon: 'tabler:checks', label: 'Leído por el cliente' },
  FAILED: { icon: 'tabler:alert-circle', label: 'No entregado' }
}

interface Props {
  status: MessageDeliveryStatus | null
  error: string | null
  onDarkBubble: boolean
}

/** Tildes de WhatsApp de un mensaje saliente: enviado, entregado, leído o fallido (con el motivo). */
const MessageDeliveryTicks = ({ status, error, onDarkBubble }: Props) => {
  if (!status) return null

  const meta = STATUS_META[status]
  const isFailed = status === 'FAILED'
  const pendingColor = onDarkBubble ? 'rgba(255,255,255,0.8)' : 'text.disabled'
  const failedColor = onDarkBubble ? 'error.light' : 'error.main'
  const tooltip = isFailed && error ? `${meta.label}: ${error}` : meta.label

  return (
    <Tooltip title={tooltip} arrow>
      <Box
        component='span'
        role='img'
        aria-label={tooltip}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.5,
          ml: 1,
          verticalAlign: 'middle',
          fontWeight: isFailed ? 700 : 400,
          color: isFailed ? failedColor : status === 'READ' ? READ_COLOR : pendingColor
        }}
      >
        <Icon icon={meta.icon} fontSize='0.95rem' />
        {isFailed && meta.label}
      </Box>
    </Tooltip>
  )
}

export default MessageDeliveryTicks
