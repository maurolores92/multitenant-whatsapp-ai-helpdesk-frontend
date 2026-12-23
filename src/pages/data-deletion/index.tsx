// ** React Imports
import { ReactNode } from 'react'

// ** Next Imports
import Head from 'next/head'
import Link from 'next/link'

// ** MUI Imports
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import Divider from '@mui/material/Divider'
import List from '@mui/material/List'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

// ** Icon & Layout Imports
import Icon from 'src/@core/components/icon'
import themeConfig from 'src/configs/themeConfig'
import {
  LEGAL_COMPANY,
  LegalBullet,
  LegalCompanyCards,
  LegalSectionHeading,
  PublicLegalLayout
} from 'src/views/pages/legal/PublicLegalLayout'
import DemoPrivacyNotice from 'src/views/pages/legal/DemoPrivacyNotice'
import { HAS_BACKEND } from 'src/configs/api'

const DELETABLE_DATA = [
  'Número de teléfono de WhatsApp y nombre de perfil almacenado en nuestra agenda de atención.',
  'Historial de mensajes de texto, imágenes, audios o documentos intercambiados a través de WhatsApp Business Cloud API.',
  'Contexto conversacional y registros asociados a la atención automática o humana en la plataforma HelpDesk.'
]

const STEPS = [
  'Identificá el número de WhatsApp completo (con código de país y área, por ejemplo +54 9 223...) sobre el cual solicitás la eliminación.',
  'Enviá tu solicitud por correo electrónico a privacidad@helpcopies.com o directamente por mensaje al WhatsApp oficial de Help Copies S.R.L. indicando: "Solicito eliminar mis datos personales".',
  'Nuestro equipo verificará la titularidad de la línea y ejecutará la eliminación o anonimización dentro de un plazo máximo de 10 días hábiles.',
  'Recibirás una confirmación por el mismo medio una vez completado el proceso.'
]

const MAILTO_HREF = `mailto:${LEGAL_COMPANY.email}?subject=${encodeURIComponent(
  'Solicitud de Eliminación de Datos - WhatsApp'
)}&body=${encodeURIComponent(
  'Hola equipo de Help Copies S.R.L.,\n\nSolicito la eliminación de mis datos personales e historial de WhatsApp asociados al siguiente número:\n- Nombre / Razón Social:\n- Teléfono WhatsApp (con código de país/área):\n\nGracias.'
)}`

const DataDeletionPage = () => {
  return (
    <>
      <Head>
        <title>{`Eliminación de Datos de Usuario | ${LEGAL_COMPANY.brandName}`}</title>
        <meta
          name='description'
          content={`Instrucciones oficiales de eliminación de datos personales e historial de WhatsApp de ${LEGAL_COMPANY.legalName}.`}
        />
      </Head>

      <Container maxWidth='md' sx={{ py: { xs: 2, md: 4 } }}>
        <Card sx={{ borderRadius: 2 }}>
          <CardContent sx={{ p: { xs: 4, sm: 6, md: 8 } }}>
            <Stack direction='row' spacing={1.5} sx={{ flexWrap: 'wrap', gap: 1, mb: 3 }}>
              <Chip
                size='small'
                color='warning'
                variant='outlined'
                icon={<Icon icon='tabler:trash-x' fontSize='0.95rem' />}
                label='Instrucciones de Eliminación de Datos (Meta / Ley 25.326)'
              />
              <Chip size='small' variant='outlined' label={`Actualizado: ${LEGAL_COMPANY.updatedAt}`} />
            </Stack>

            <Typography variant='h4' sx={{ fontWeight: 700, mb: 2 }}>
              Eliminación de Datos de Usuario
            </Typography>
            <Typography variant='body1' sx={{ color: 'text.secondary', mb: 4 }}>
              En <strong>{LEGAL_COMPANY.legalName}</strong> garantizamos tu derecho a solicitar el borrado definitivo de los
              datos personales e historial de mensajes recopilados a través de nuestros canales oficiales de{' '}
              <strong>WhatsApp Business Cloud API</strong> y la plataforma <strong>{themeConfig.templateName}</strong>.
            </Typography>

            <LegalCompanyCards />

            <Divider sx={{ my: 4 }} />

            <Box sx={{ mb: 5 }}>
              <LegalSectionHeading icon='tabler:database-off' title='1. Qué datos podés solicitar eliminar' />
              <List dense disablePadding>
                {DELETABLE_DATA.map((item, idx) => (
                  <LegalBullet key={idx} icon='tabler:check' color='primary.main'>
                    {item}
                  </LegalBullet>
                ))}
              </List>
            </Box>

            <Box sx={{ mb: 5 }}>
              <LegalSectionHeading icon='tabler:list-check' title='2. Cómo solicitar la eliminación paso a paso' />
              <List dense disablePadding sx={{ mb: 3 }}>
                {STEPS.map((step, idx) => (
                  <LegalBullet key={idx} icon='tabler:circle-arrow-right' color='warning.main'>
                    <strong>Paso {idx + 1}:</strong> {step}
                  </LegalBullet>
                ))}
              </List>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  component='a'
                  href={MAILTO_HREF}
                  variant='contained'
                  color='primary'
                  startIcon={<Icon icon='tabler:mail' />}
                >
                  Solicitar eliminación por email
                </Button>
                <Button
                  component={Link}
                  href='/privacy-policy'
                  variant='outlined'
                  startIcon={<Icon icon='tabler:shield-lock' />}
                >
                  Ver Política de Privacidad completa
                </Button>
              </Stack>
            </Box>

            <Alert severity='info'>
              <strong>Excepciones legales:</strong> únicamente podrán conservarse bloqueados aquellos registros mínimos de
              facturación, órdenes de servicio o respaldo fiscal que Help Copies S.R.L. deba mantener por obligación legal vigente
              conforme a la legislación argentina (Ley N° 25.326).
            </Alert>
          </CardContent>
        </Card>
      </Container>
    </>
  )
}

DataDeletionPage.getLayout = (page: ReactNode) => <PublicLegalLayout>{page}</PublicLegalLayout>
DataDeletionPage.authGuard = false
DataDeletionPage.guestGuard = false

export default HAS_BACKEND ? DataDeletionPage : DemoPrivacyNotice
