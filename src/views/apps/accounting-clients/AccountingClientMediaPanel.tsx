// ** React Imports
import { useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Dialog from '@mui/material/Dialog'
import Typography from '@mui/material/Typography'
import ButtonBase from '@mui/material/ButtonBase'
import CircularProgress from '@mui/material/CircularProgress'

// ** Hooks & Subcomponents
import { useRemoteData } from 'src/hooks/useRemoteData'
import MessageAttachment from 'src/views/apps/whatsapp-chat/MessageAttachment'
import { fetchClientMedia } from './useAccountingClientCounters'

interface Props {
  clientId: string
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

/** Fotos y archivos que mandó el cliente este mes, para leer el contador y cargarlo a mano. */
const AccountingClientMediaPanel = ({ clientId }: Props) => {
  const { data: media, isLoading } = useRemoteData(`media:${clientId}`, () => fetchClientMedia(clientId))
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress size={24} aria-label='Cargando fotos' />
      </Box>
    )
  }

  if (!media || media.length === 0) return null

  const selected = media.find(item => item.id === selectedId) ?? media[0]

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant='subtitle2' sx={{ mb: 2 }}>
        Fotos y archivos de este mes ({formatDateTime(selected.createdAt)})
      </Typography>
      <MessageAttachment
        mediaUrl={selected.mediaUrl}
        mediaType={selected.mediaType}
        isAgent={false}
        onPreviewImage={setPreviewUrl}
      />
      {media.length > 1 && (
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          {media.map((item, index) => (
            <ButtonBase
              key={item.id}
              aria-label={`Ver adjunto ${index + 1} del ${formatDateTime(item.createdAt)}`}
              aria-pressed={item.id === selected.id}
              onClick={() => setSelectedId(item.id)}
              sx={{
                width: 56,
                height: 56,
                borderRadius: 1,
                overflow: 'hidden',
                border: theme =>
                  `2px solid ${item.id === selected.id ? theme.palette.primary.main : theme.palette.divider}`
              }}
            >
              {item.mediaType?.startsWith('image/') && item.mediaUrl.startsWith('data:') ? (
                <Box
                  component='img'
                  src={item.mediaUrl}
                  alt=''
                  sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <Typography variant='caption'>{item.mediaType?.startsWith('video/') ? 'Video' : 'Archivo'}</Typography>
              )}
            </ButtonBase>
          ))}
        </Box>
      )}

      <Dialog open={previewUrl !== null} onClose={() => setPreviewUrl(null)} maxWidth='lg'>
        {previewUrl && (
          <Box
            component='img'
            src={previewUrl}
            alt='Foto del contador'
            onClick={() => setPreviewUrl(null)}
            sx={{ display: 'block', maxWidth: '100%', maxHeight: '90vh', cursor: 'zoom-out' }}
          />
        )}
      </Dialog>
    </Box>
  )
}

export default AccountingClientMediaPanel
