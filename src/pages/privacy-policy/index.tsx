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
import ListItem from '@mui/material/ListItem'
import ListItemIcon from '@mui/material/ListItemIcon'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

// ** Icon & Branding Imports
import Icon from 'src/@core/components/icon'
import BlankLayout from 'src/@core/layouts/BlankLayout'
import UserLayout from 'src/layouts/UserLayout'
import AppLogo from 'src/layouts/components/AppLogo'
import AppBrandName from 'src/layouts/components/AppBrandName'
import themeConfig from 'src/configs/themeConfig'
import { useAuth } from 'src/hooks/useAuth'

const COMPANY = {
  legalName: 'Help Copies S.R.L.',
  brandName: 'HelpCopies SRL',
  address: 'Rivadavia 3869, Mar del Plata, Provincia de Buenos Aires, Argentina',
  email: 'privacidad@helpcopies.com',
  updatedAt: '9 de diciembre de 2026'
}

const DATA_CATEGORIES = [
  'Número telefónico de WhatsApp (en formato internacional E.164) y nombre de perfil público informado por WhatsApp.',
  'Mensajes de texto, imágenes (por ejemplo, fotografías de equipos o etiquetas) y archivos adjuntos enviados a nuestras líneas oficiales de atención.',
  'Datos técnicos y operativos vinculados al servicio: códigos o series de impresoras/equipos, fallas reportadas, órdenes de servicio y seguimiento administrativo.',
  'Registros de auditoría y metadatos de entrega de mensajes (enviado, entregado, leído) necesarios para asegurar la trazabilidad del soporte.'
]

const PURPOSES = [
  'Gestionar consultas de soporte técnico, diagnósticos preliminares y derivación de órdenes de servicio.',
  'Coordinar atención comercial, entrega de insumos/tóner y comunicaciones administrativas o contables con clientes registrados.',
  'Operar la mensajería oficial mediante WhatsApp Business Cloud API (Meta Platforms, Inc.) y triaje asistido por Inteligencia Artificial.',
  'Garantizar la seguridad informática, prevenir abusos y cumplir obligaciones legales vigentes.'
]

const SECURITY_MEASURES = [
  'Comunicaciones cifradas mediante HTTPS/TLS en todos los endpoints y webhooks.',
  'Control de acceso basado en roles, permisos granulares y separación por área operativa.',
  'Ventana acotada de memoria contextual para la IA de soporte técnico (24 horas por conversación activa) y registro auditable de acciones.'
]

/**
 * Envuelve la página en UserLayout cuando el operador tiene sesión iniciada (mantiene el navbar),
 * o en BlankLayout limpio para visitantes públicos y validadores automáticos de Meta.
 */
const PrivacyPolicyLayout = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth()

  if (user) {
    return <UserLayout>{children}</UserLayout>
  }

  return (
    <BlankLayout>
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', py: { xs: 4, md: 6 } }}>
        <Container maxWidth='md'>
          <Paper
            elevation={0}
            sx={{
              px: 4,
              py: 3,
              mb: 4,
              borderRadius: 2,
              border: theme => `1px solid ${theme.palette.divider}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 2
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <AppLogo size={32} />
              <AppBrandName variant='h5' />
            </Box>
            <Button component={Link} href='/login' variant='outlined' size='small' startIcon={<Icon icon='tabler:login' />}>
              Acceso al sistema
            </Button>
          </Paper>
        </Container>
        {children}
      </Box>
    </BlankLayout>
  )
}

const SectionHeading = ({ icon, title, id }: { icon: string; title: string; id?: string }) => (
  <Box id={id} sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, scrollMarginTop: 88 }}>
    <Box
      sx={{
        width: 34,
        height: 34,
        borderRadius: 1.5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'action.selected',
        color: 'primary.main',
        flexShrink: 0
      }}
    >
      <Icon icon={icon} fontSize='1.2rem' />
    </Box>
    <Typography variant='h6' sx={{ fontWeight: 700 }}>
      {title}
    </Typography>
  </Box>
)

const PolicyBullet = ({ icon, color, children }: { icon: string; color: string; children: ReactNode }) => (
  <ListItem sx={{ px: 0, py: 0.75, alignItems: 'flex-start' }}>
    <ListItemIcon sx={{ minWidth: 28, mt: 0.5, color }}>
      <Icon icon={icon} fontSize='1rem' />
    </ListItemIcon>
    <Typography variant='body2' sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
      {children}
    </Typography>
  </ListItem>
)

const PrivacyPolicyPage = () => {
  return (
    <>
      <Head>
        <title>{`Política de Privacidad y Términos de Uso | ${themeConfig.companyName}`}</title>
        <meta
          name='description'
          content={`Política de Privacidad, Instrucciones de Eliminación de Datos y Términos de Uso de ${COMPANY.legalName} para la plataforma ${themeConfig.templateName} y canales oficiales de WhatsApp Business.`}
        />
      </Head>

      <Container maxWidth='md' sx={{ py: { xs: 2, md: 4 } }}>
        <Card sx={{ borderRadius: 2 }}>
          <CardContent sx={{ p: { xs: 4, sm: 6, md: 8 } }}>
            {/* Encabezado */}
            <Stack direction='row' spacing={1.5} sx={{ flexWrap: 'wrap', gap: 1, mb: 3 }}>
              <Chip
                size='small'
                color='primary'
                variant='outlined'
                icon={<Icon icon='tabler:shield-lock' fontSize='0.95rem' />}
                label='Documento Oficial de Privacidad'
              />
              <Chip size='small' variant='outlined' label={`Actualizado: ${COMPANY.updatedAt}`} />
            </Stack>

            <Typography variant='h4' sx={{ fontWeight: 700, mb: 2 }}>
              Política de Privacidad y Términos de Uso
            </Typography>
            <Typography variant='body1' sx={{ color: 'text.secondary', mb: 4 }}>
              En <strong>{COMPANY.legalName}</strong> ({COMPANY.brandName}) respetamos tu privacidad y protegemos los datos
              personales tratados a través de nuestra plataforma <strong>{themeConfig.templateName}</strong> y nuestros canales
              oficiales conectados a la <strong>API de WhatsApp Business Cloud</strong>.
            </Typography>

            {/* Resumen de identificación */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
                gap: 3,
                mb: 4
              }}
            >
              <Paper variant='outlined' sx={{ p: 3, height: '100%' }}>
                <Typography variant='caption' sx={{ color: 'text.disabled', textTransform: 'uppercase', fontWeight: 700 }}>
                  Responsable
                </Typography>
                <Typography variant='body2' sx={{ fontWeight: 600, mt: 0.5 }}>
                  {COMPANY.legalName}
                </Typography>
              </Paper>
              <Paper variant='outlined' sx={{ p: 3, height: '100%' }}>
                <Typography variant='caption' sx={{ color: 'text.disabled', textTransform: 'uppercase', fontWeight: 700 }}>
                  Domicilio
                </Typography>
                <Typography variant='body2' sx={{ fontWeight: 600, mt: 0.5 }}>
                  {COMPANY.address}
                </Typography>
              </Paper>
              <Paper variant='outlined' sx={{ p: 3, height: '100%' }}>
                <Typography variant='caption' sx={{ color: 'text.disabled', textTransform: 'uppercase', fontWeight: 700 }}>
                  Contacto de Privacidad
                </Typography>
                <Typography variant='body2' sx={{ fontWeight: 600, mt: 0.5 }}>
                  <a href={`mailto:${COMPANY.email}`} style={{ color: 'inherit' }}>
                    {COMPANY.email}
                  </a>
                </Typography>
              </Paper>
            </Box>

            {/* Accesos rápidos */}
            <Stack direction='row' spacing={2} sx={{ flexWrap: 'wrap', gap: 1.5, mb: 5 }}>
              <Button size='small' variant='outlined' href='#datos-recopilados'>
                Datos recopilados
              </Button>
              <Button size='small' variant='outlined' href='#terceros'>
                Terceros (Meta / IA)
              </Button>
              <Button size='small' variant='outlined' color='warning' href='#eliminacion-de-datos'>
                Eliminación de datos
              </Button>
              <Button size='small' variant='outlined' href='#terminos-de-uso'>
                Términos de uso
              </Button>
            </Stack>

            <Divider sx={{ my: 4 }} />

            {/* 1. Responsable */}
            <Box sx={{ mb: 5 }}>
              <SectionHeading icon='tabler:building' title='1. Responsable del Tratamiento' />
              <Typography variant='body2' sx={{ color: 'text.secondary', lineHeight: 1.75 }}>
                El responsable del tratamiento de los datos personales es <strong>{COMPANY.legalName}</strong>, con domicilio en{' '}
                <strong>{COMPANY.address}</strong>. Para cualquier consulta vinculada a esta política o al ejercicio de tus derechos,
                podés escribirnos a{' '}
                <a href={`mailto:${COMPANY.email}`}>
                  <strong>{COMPANY.email}</strong>
                </a>
                .
              </Typography>
            </Box>

            {/* 2. Datos recopilados */}
            <Box sx={{ mb: 5 }}>
              <SectionHeading id='datos-recopilados' icon='tabler:database' title='2. Datos Personales que Recopilamos' />
              <Typography variant='body2' sx={{ color: 'text.secondary', mb: 2 }}>
                Cuando te comunicás con nuestros números oficiales de WhatsApp o utilizás los servicios de soporte de{' '}
                {COMPANY.legalName}, podemos tratar las siguientes categorías de datos:
              </Typography>
              <List dense disablePadding>
                {DATA_CATEGORIES.map((item, idx) => (
                  <PolicyBullet key={idx} icon='tabler:check' color='primary.main'>
                    {item}
                  </PolicyBullet>
                ))}
              </List>
            </Box>

            {/* 3. Finalidad */}
            <Box sx={{ mb: 5 }}>
              <SectionHeading icon='tabler:target-arrow' title='3. Finalidad del Tratamiento' />
              <List dense disablePadding>
                {PURPOSES.map((item, idx) => (
                  <PolicyBullet key={idx} icon='tabler:circle-check' color='success.main'>
                    {item}
                  </PolicyBullet>
                ))}
              </List>
              <Typography variant='body2' sx={{ color: 'text.secondary', mt: 2, lineHeight: 1.75 }}>
                <strong>No vendemos, alquilamos ni comercializamos</strong> tus datos personales ni tu historial de conversaciones con
                terceros bajo ninguna circunstancia.
              </Typography>
            </Box>

            {/* 4. Proveedores y terceros */}
            <Box sx={{ mb: 5 }}>
              <SectionHeading id='terceros' icon='tabler:cloud-lock' title='4. Integraciones y Proveedores Tecnológicos' />
              <Typography variant='body2' sx={{ color: 'text.secondary', lineHeight: 1.75, mb: 2 }}>
                Para prestar el servicio de mensajería y asistencia técnica, la plataforma opera sobre infraestructura segura e
                interactúa estrictamente con los siguientes proveedores tecnológicos:
              </Typography>
              <List dense disablePadding>
                <PolicyBullet icon='tabler:brand-whatsapp' color='info.main'>
                  Meta Platforms, Inc. (WhatsApp Business Cloud API): canal oficial utilizado para recibir y enviar mensajes,
                  imágenes y confirmaciones de entrega.
                </PolicyBullet>
                <PolicyBullet icon='tabler:robot' color='info.main'>
                  Google LLC (Google Gemini API): utilizado para analizar consultas técnicas y asistir en el triaje inicial de
                  fallas o derivación a técnicos humanos.
                </PolicyBullet>
              </List>
            </Box>

            {/* 5. Seguridad y conservación */}
            <Box sx={{ mb: 5 }}>
              <SectionHeading icon='tabler:lock-check' title='5. Seguridad y Plazo de Conservación' />
              <List dense disablePadding sx={{ mb: 2 }}>
                {SECURITY_MEASURES.map((item, idx) => (
                  <PolicyBullet key={idx} icon='tabler:shield-check' color='primary.main'>
                    {item}
                  </PolicyBullet>
                ))}
              </List>
              <Typography variant='body2' sx={{ color: 'text.secondary', lineHeight: 1.75 }}>
                Los datos se conservan únicamente durante el tiempo necesario para brindar soporte técnico, mantener la relación
                comercial o cumplir obligaciones legales y contables aplicables conforme a la normativa argentina (Ley N° 25.326 de
                Protección de Datos Personales).
              </Typography>
            </Box>

            {/* 6. Eliminación de datos (Meta Data Deletion Instructions) */}
            <Box sx={{ mb: 5 }}>
              <SectionHeading
                id='eliminacion-de-datos'
                icon='tabler:trash-x'
                title='6. Derechos del Titular e Instrucciones de Eliminación de Datos'
              />
              <Alert severity='info' sx={{ mb: 2.5 }}>
                Podés solicitar en cualquier momento el acceso, rectificación, actualización o{' '}
                <strong>eliminación definitiva de tus datos personales e historial de WhatsApp</strong>.
              </Alert>
              <Typography variant='body2' sx={{ color: 'text.secondary', mb: 2, lineHeight: 1.75 }}>
                Para iniciar una solicitud de eliminación de datos (conforme a las políticas de Meta Platform y la Ley N° 25.326):
              </Typography>
              <List dense disablePadding>
                <PolicyBullet icon='tabler:mail' color='warning.main'>
                  Enviá un correo electrónico a{' '}
                  <a href={`mailto:${COMPANY.email}?subject=Solicitud%20de%20Eliminacion%20de%20Datos%20-%20WhatsApp`}>
                    <strong>{COMPANY.email}</strong>
                  </a>{' '}
                  con el asunto <em>&ldquo;Solicitud de Eliminación de Datos - WhatsApp&rdquo;</em>, indicando tu nombre y el
                  número de teléfono WhatsApp (con código de país y área).
                </PolicyBullet>
                <PolicyBullet icon='tabler:message-circle' color='warning.main'>
                  También podés solicitarlo directamente escribiendo por nuestro WhatsApp oficial con el mensaje:{' '}
                  <em>&ldquo;Solicito eliminar mis datos personales&rdquo;</em>.
                </PolicyBullet>
                <PolicyBullet icon='tabler:clock-check' color='warning.main'>
                  Plazo de atención: procesaremos la baja o anonimización dentro de un máximo de 10 días hábiles y te enviaremos
                  confirmación por el mismo medio, exceptuando únicamente los registros que deban conservarse por obligación legal
                  o fiscal vigente.
                </PolicyBullet>
              </List>
            </Box>

            <Divider sx={{ my: 4 }} />

            {/* 7. Términos de uso resumidos */}
            <Box sx={{ mb: 2 }}>
              <SectionHeading id='terminos-de-uso' icon='tabler:file-text' title='7. Términos de Uso Resumidos' />
              <Typography variant='body2' sx={{ color: 'text.secondary', lineHeight: 1.75, mb: 2 }}>
                El uso de los canales de atención de <strong>{COMPANY.legalName}</strong> y del sistema{' '}
                <strong>{themeConfig.templateName}</strong> implica la aceptación de las siguientes condiciones generales:
              </Typography>
              <List dense disablePadding>
                <PolicyBullet icon='tabler:point' color='text.secondary'>
                  Uso legítimo: los canales de WhatsApp y la plataforma web están destinados exclusivamente a consultas de soporte
                  técnico, gestión de equipos, insumos y gestiones administrativas vinculadas a Help Copies S.R.L.
                </PolicyBullet>
                <PolicyBullet icon='tabler:point' color='text.secondary'>
                  Alcance del asistente automático: las indicaciones brindadas por el asistente de IA son de orientación inicial; los
                  diagnósticos definitivos, presupuestos y horarios de visita técnica son confirmados únicamente por personal de
                  Help Copies S.R.L.
                </PolicyBullet>
                <PolicyBullet icon='tabler:point' color='text.secondary'>
                  Modificaciones y jurisdicción: Help Copies S.R.L. podrá actualizar estos términos y políticas para adecuarlos a
                  mejoras operativas o cambios normativos. Toda controversia se regirá por las leyes de la República Argentina, con
                  jurisdicción en los tribunales ordinarios de Mar del Plata.
                </PolicyBullet>
              </List>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </>
  )
}

PrivacyPolicyPage.getLayout = (page: ReactNode) => <PrivacyPolicyLayout>{page}</PrivacyPolicyLayout>
PrivacyPolicyPage.authGuard = false
PrivacyPolicyPage.guestGuard = false

export default PrivacyPolicyPage
