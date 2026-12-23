// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Dialog from '@mui/material/Dialog'
import Typography from '@mui/material/Typography'
import CircularProgress from '@mui/material/CircularProgress'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomChip from 'src/@core/components/mui/chip'

// ** Hooks, Helpers & Subcomponents
import { useRemoteData } from 'src/hooks/useRemoteData'
import MessageAttachment from 'src/views/apps/whatsapp-chat/MessageAttachment'
import { fetchClientMessages } from './useAccountingClientCounters'
import { extractCounterCandidates, isMediaPlaceholder } from './counterCandidates'
import { formatCounter } from './types'

interface Props {
  clientId: string

  /** Pasa un número del mensaje al campo "Agregar contador" */
  onPickCounter: (value: number) => void
}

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
 * Últimos mensajes que mandó el cliente: texto, fotos y archivos. Los números que pueden ser un contador
 * aparecen como botones para cargarlos con un clic.
 */
const AccountingClientMessagesPanel = ({ clientId, onPickCounter }: Props) => {
  const { data: messages, isLoading } = useRemoteData(`messages:${clientId}`, () => fetchClientMessages(clientId))
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  return (
    <Box>
      <Typography variant='subtitle2' sx={{ mb: 2 }}>
        Últimos mensajes del cliente
      </Typography>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress size={24} aria-label='Cargando mensajes' />
        </Box>
      ) : !messages || messages.length === 0 ? (
        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
          Todavía no escribió por la línea de Contadores.
        </Typography>
      ) : (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            maxHeight: 420,
            overflowY: 'auto',
            pr: 1
          }}
        >
          {messages.map(message => {
            const candidates = extractCounterCandidates(message.content)
            const showText = message.content && !(message.mediaUrl && isMediaPlaceholder(message.content))

            return (
              <Box
                key={message.id}
                sx={{ p: 3, borderRadius: 1, bgcolor: 'action.hover', display: 'flex', flexDirection: 'column', gap: 1.5 }}
              >
                <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                  {formatDateTime(message.createdAt)}
                </Typography>
                <MessageAttachment
                  mediaUrl={message.mediaUrl}
                  mediaType={message.mediaType}
                  isAgent={false}
                  onPreviewImage={setPreviewUrl}
                />
                {showText && (
                  <Typography variant='body2' sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                    {message.content}
                  </Typography>
                )}
                {candidates.length > 0 && (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {candidates.map(value => (
                      <CustomChip
                        key={value}
                        rounded
                        size='small'
                        skin='light'
                        color='primary'
                        icon={<Icon icon='tabler:arrow-right' fontSize='0.875rem' />}
                        label={`Usar ${formatCounter(value)}`}
                        onClick={() => onPickCounter(value)}
                      />
                    ))}
                  </Box>
                )}
              </Box>
            )
          })}
        </Box>
      )}

      <Dialog open={previewUrl !== null} onClose={() => setPreviewUrl(null)} maxWidth='lg'>
        {previewUrl && (
          <Box
            component='img'
            src={previewUrl}
            alt='Foto que mandó el cliente'
            onClick={() => setPreviewUrl(null)}
            sx={{ display: 'block', maxWidth: '100%', maxHeight: '90vh', cursor: 'zoom-out' }}
          />
        )}
      </Dialog>
    </Box>
  )
}

export default AccountingClientMessagesPanel
