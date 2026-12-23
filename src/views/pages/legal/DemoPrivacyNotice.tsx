import { ReactNode } from 'react'
import Head from 'next/head'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import themeConfig from 'src/configs/themeConfig'
import { PublicLegalLayout } from './PublicLegalLayout'

/** Reemplaza las páginas legales en la demo pública, que no atiende a clientes reales. */
const DemoPrivacyNotice = () => (
  <Container maxWidth='md'>
    <Head>
      <title>{`Privacidad de la demo | ${themeConfig.templateName}`}</title>
    </Head>
    <Paper variant='outlined' sx={{ p: { xs: 4, md: 6 } }}>
      <Typography variant='h4' component='h1' sx={{ mb: 4 }}>
        Privacidad de la demo
      </Typography>
      <Typography sx={{ mb: 3 }}>
        Esta es una demostración. Los clientes, chats, teléfonos y tickets son inventados, y no está conectada a WhatsApp.
      </Typography>
      <Typography sx={{ mb: 3 }}>
        No hace falta registrarse. Los cambios que hagas se guardan solo en tu navegador y puedes borrarlos con la opción
        &quot;Reiniciar la demo&quot; del menú de usuario.
      </Typography>
      <Typography color='text.secondary'>
        Cada empresa que usa la aplicación publica aquí su propia política de privacidad.
      </Typography>
    </Paper>
  </Container>
)

DemoPrivacyNotice.getLayout = (page: ReactNode) => <PublicLegalLayout>{page}</PublicLegalLayout>
DemoPrivacyNotice.authGuard = false
DemoPrivacyNotice.guestGuard = false

export default DemoPrivacyNotice
