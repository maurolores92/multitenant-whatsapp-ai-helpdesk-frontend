// ** MUI Imports
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'

// ** Custom Components
import Icon from 'src/@core/components/icon'

interface Props {
  mediaUrl?: string | null
  mediaType?: string | null
  isAgent: boolean
  onPreviewImage: (url: string) => void
}

const resolveKind = (mediaUrl: string, mediaType?: string | null) => {
  const type = mediaType || mediaUrl.slice(5, mediaUrl.indexOf(';'))
  if (type.startsWith('image/')) return 'image'
  if (type.startsWith('audio/')) return 'audio'
  if (type.startsWith('video/')) return 'video'

  return 'file'
}

const FILE_EXTENSIONS: Record<string, string> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png'
}

/** Adjunto de un mensaje de WhatsApp: foto (con vista ampliada), audio, video o documento descargable. */
const MessageAttachment = ({ mediaUrl, mediaType, isAgent, onPreviewImage }: Props) => {
  // Solo se muestran archivos guardados como data URL: nunca se navega a direcciones externas
  if (!mediaUrl || !mediaUrl.startsWith('data:')) return null

  const kind = resolveKind(mediaUrl, mediaType)

  if (kind === 'image') {
    return (
      <Box
        component='img'
        src={mediaUrl}
        alt='Imagen adjunta de WhatsApp'
        onClick={() => onPreviewImage(mediaUrl)}
        sx={{
          display: 'block',
          maxWidth: '100%',
          maxHeight: 260,
          borderRadius: 1.5,
          mb: 1.5,
          cursor: 'zoom-in',
          objectFit: 'contain',
          border: theme => `1px solid ${theme.palette.divider}`
        }}
      />
    )
  }

  if (kind === 'audio') {
    return <Box component='audio' controls src={mediaUrl} sx={{ display: 'block', maxWidth: '100%', mb: 1.5 }} />
  }

  if (kind === 'video') {
    return (
      <Box component='video' controls src={mediaUrl} sx={{ display: 'block', maxWidth: '100%', maxHeight: 260, mb: 1.5 }} />
    )
  }

  const extension = FILE_EXTENSIONS[mediaType || ''] || 'bin'

  return (
    <Button
      size='small'
      variant='outlined'
      color={isAgent ? 'inherit' : 'primary'}
      href={mediaUrl}
      download={`adjunto-whatsapp.${extension}`}
      startIcon={<Icon icon='tabler:file-download' />}
      sx={{ mb: 1.5 }}
    >
      Descargar documento
    </Button>
  )
}

export default MessageAttachment
