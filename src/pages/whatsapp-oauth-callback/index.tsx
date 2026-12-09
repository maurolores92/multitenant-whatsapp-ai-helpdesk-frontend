// ** React Imports
import { ReactNode, useEffect, useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'

// ** Layout & Icons
import BlankLayout from 'src/@core/layouts/BlankLayout'
import Icon from 'src/@core/components/icon'

export const META_OAUTH_MESSAGE_TYPE = 'HELPCOPIES_META_OAUTH_CALLBACK'
export const META_OAUTH_CHANNEL = 'meta_whatsapp_oauth'

const WhatsAppOAuthCallbackPage = () => {
  const [statusMessage, setStatusMessage] = useState('Completando vinculación con WhatsApp Business...')
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    const search = new URLSearchParams(window.location.search)
    const code = search.get('code') || undefined
    const state = search.get('state') || undefined
    const error = search.get('error_description') || search.get('error_message') || search.get('error') || undefined

    const payload = {
      type: META_OAUTH_MESSAGE_TYPE,
      code,
      state,
      error
    }

    try {
      if (window.opener && !window.opener.closed) {
        window.opener.postMessage(payload, window.location.origin)
      }
    } catch {
      // Ignorar si el navegador restringió window.opener; BroadcastChannel entrega el mensaje igual
    }

    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const channel = new BroadcastChannel(META_OAUTH_CHANNEL)
        channel.postMessage(payload)
        channel.close()
      }
    } catch {
      // Sin BroadcastChannel disponible
    }

    if (error) {
      setHasError(true)
      setStatusMessage(error)
    } else if (code) {
      setStatusMessage('Autorización recibida. Podés cerrar esta ventana.')
    } else {
      setHasError(true)
      setStatusMessage('No se recibió código de autorización de Meta.')
    }

    const timer = window.setTimeout(() => {
      window.close()
    }, 350)

    return () => window.clearTimeout(timer)
  }, [])

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        p: 4
      }}
    >
      <Card sx={{ maxWidth: 440, width: '100%', textAlign: 'center' }}>
        <CardContent sx={{ p: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
          {hasError ? (
            <Icon icon='tabler:alert-circle' fontSize='2.5rem' color='error' />
          ) : (
            <CircularProgress size={36} />
          )}
          <Typography variant='h6' sx={{ fontWeight: 700 }}>
            Vinculación WhatsApp Business
          </Typography>
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            {statusMessage}
          </Typography>
          <Button variant='outlined' size='small' onClick={() => window.close()}>
            Cerrar ventana
          </Button>
        </CardContent>
      </Card>
    </Box>
  )
}

WhatsAppOAuthCallbackPage.getLayout = (page: ReactNode) => <BlankLayout>{page}</BlankLayout>
WhatsAppOAuthCallbackPage.authGuard = false
WhatsAppOAuthCallbackPage.guestGuard = false

export default WhatsAppOAuthCallbackPage
