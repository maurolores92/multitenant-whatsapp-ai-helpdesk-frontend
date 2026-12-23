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

const PrivacyPolicyPage = () => {
  return (
    <>
      <Head>
        <title>{`Política de Privacidad y Términos de Uso | ${LEGAL_COMPANY.brandName}`}</title>
        <meta
          name='description'
          content={`Política de Privacidad, Instrucciones de Eliminación de Datos y Términos de Uso de ${LEGAL_COMPANY.legalName} para la plataforma ${themeConfig.templateName} y canales oficiales de WhatsApp Business.`}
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
              <Chip size='small' variant='outlined' label={`Actualizado: ${LEGAL_COMPANY.updatedAt}`} />
            </Stack>

            <Typography variant='h4' sx={{ fontWeight: 700, mb: 2 }}>
              Política de Privacidad y Términos de Uso
            </Typography>
            <Typography variant='body1' sx={{ color: 'text.secondary', mb: 4 }}>
              En <strong>{LEGAL_COMPANY.legalName}</strong> ({LEGAL_COMPANY.brandName}) respetamos tu privacidad y protegemos
              los datos personales tratados a través de nuestra plataforma <strong>{themeConfig.templateName}</strong> y
              nuestros canales oficiales conectados a la <strong>API de WhatsApp Business Cloud</strong>.
            </Typography>

            <LegalCompanyCards />

            {/* Accesos rápidos */}
            <Stack direction='row' spacing={2} sx={{ flexWrap: 'wrap', gap: 1.5, mb: 5 }}>
              <Button size='small' variant='outlined' href='#datos-recopilados'>
                Datos recopilados
              </Button>
              <Button size='small' variant='outlined' href='#terceros'>
                Terceros (Meta / IA)
              </Button>
              <Button size='small' variant='outlined' color='warning' component={Link} href='/data-deletion'>
                Eliminación de datos
              </Button>
              <Button size='small' variant='outlined' href='#terminos-de-uso'>
                Términos de uso
              </Button>
            </Stack>

            <Divider sx={{ my: 4 }} />

            {/* 1. Responsable */}
            <Box sx={{ mb: 5 }}>
              <LegalSectionHeading icon='tabler:building' title='1. Responsable del Tratamiento' />
              <Typography variant='body2' sx={{ color: 'text.secondary', lineHeight: 1.75 }}>
                El responsable del tratamiento de los datos personales es <strong>{LEGAL_COMPANY.legalName}</strong>, con
                domicilio en <strong>{LEGAL_COMPANY.address}</strong>. Para cualquier consulta vinculada a esta política o al
                ejercicio de tus derechos, podés escribirnos a{' '}
                <a href={`mailto:${LEGAL_COMPANY.email}`}>
                  <strong>{LEGAL_COMPANY.email}</strong>
                </a>
                .
              </Typography>
            </Box>

            {/* 2. Datos recopilados */}
            <Box sx={{ mb: 5 }}>
              <LegalSectionHeading id='datos-recopilados' icon='tabler:database' title='2. Datos Personales que Recopilamos' />
              <Typography variant='body2' sx={{ color: 'text.secondary', mb: 2 }}>
                Cuando te comunicás con nuestros números oficiales de WhatsApp o utilizás los servicios de soporte de{' '}
                {LEGAL_COMPANY.legalName}, podemos tratar las siguientes categorías de datos:
              </Typography>
              <List dense disablePadding>
                {DATA_CATEGORIES.map((item, idx) => (
                  <LegalBullet key={idx} icon='tabler:check' color='primary.main'>
                    {item}
                  </LegalBullet>
                ))}
              </List>
            </Box>

            {/* 3. Finalidad */}
            <Box sx={{ mb: 5 }}>
              <LegalSectionHeading icon='tabler:target-arrow' title='3. Finalidad del Tratamiento' />
              <List dense disablePadding>
                {PURPOSES.map((item, idx) => (
                  <LegalBullet key={idx} icon='tabler:circle-check' color='success.main'>
                    {item}
                  </LegalBullet>
                ))}
              </List>
              <Typography variant='body2' sx={{ color: 'text.secondary', mt: 2, lineHeight: 1.75 }}>
                <strong>No vendemos, alquilamos ni comercializamos</strong> tus datos personales ni tu historial de conversaciones
                con terceros bajo ninguna circunstancia.
              </Typography>
            </Box>

            {/* 4. Proveedores y terceros */}
            <Box sx={{ mb: 5 }}>
              <LegalSectionHeading id='terceros' icon='tabler:cloud-lock' title='4. Integraciones y Proveedores Tecnológicos' />
              <Typography variant='body2' sx={{ color: 'text.secondary', lineHeight: 1.75, mb: 2 }}>
                Para prestar el servicio de mensajería y asistencia técnica, la plataforma opera sobre infraestructura segura e
                interactúa estrictamente con los siguientes proveedores tecnológicos:
              </Typography>
              <List dense disablePadding>
                <LegalBullet icon='tabler:brand-whatsapp' color='info.main'>
                  Meta Platforms, Inc. (WhatsApp Business Cloud API): canal oficial utilizado para recibir y enviar mensajes,
                  imágenes y confirmaciones de entrega.
                </LegalBullet>
                <LegalBullet icon='tabler:robot' color='info.main'>
                  Google LLC (Google Gemini API): utilizado para analizar consultas técnicas y asistir en el triaje inicial de
                  fallas o derivación a técnicos humanos.
                </LegalBullet>
              </List>
            </Box>

            {/* 5. Seguridad y conservación */}
            <Box sx={{ mb: 5 }}>
              <LegalSectionHeading icon='tabler:lock-check' title='5. Seguridad y Plazo de Conservación' />
              <List dense disablePadding sx={{ mb: 2 }}>
                {SECURITY_MEASURES.map((item, idx) => (
                  <LegalBullet key={idx} icon='tabler:shield-check' color='primary.main'>
                    {item}
                  </LegalBullet>
                ))}
              </List>
              <Typography variant='body2' sx={{ color: 'text.secondary', lineHeight: 1.75 }}>
                Los datos se conservan únicamente durante el tiempo necesario para brindar soporte técnico, mantener la relación
                comercial o cumplir obligaciones legales y contables aplicables conforme a la normativa argentina (Ley N° 25.326 de
                Protección de Datos Personales).
              </Typography>
            </Box>

            {/* 6. Eliminación de datos */}
            <Box sx={{ mb: 5 }}>
              <LegalSectionHeading
                id='eliminacion-de-datos'
                icon='tabler:trash-x'
                title='6. Derechos del Titular e Instrucciones de Eliminación de Datos'
              />
              <Alert severity='info' sx={{ mb: 2.5 }}>
                Podés solicitar en cualquier momento el acceso, rectificación, actualización o{' '}
                <strong>eliminación definitiva de tus datos personales e historial de WhatsApp</strong>. También podés consultar
                la guía dedicada en{' '}
                <Link href='/data-deletion'>
                  <strong>/data-deletion</strong>
                </Link>
                .
              </Alert>
              <List dense disablePadding>
                <LegalBullet icon='tabler:mail' color='warning.main'>
                  Enviá un correo electrónico a{' '}
                  <a href={`mailto:${LEGAL_COMPANY.email}?subject=Solicitud%20de%20Eliminacion%20de%20Datos%20-%20WhatsApp`}>
                    <strong>{LEGAL_COMPANY.email}</strong>
                  </a>{' '}
                  con el asunto <em>&ldquo;Solicitud de Eliminación de Datos - WhatsApp&rdquo;</em>, indicando tu nombre y el
                  número de teléfono WhatsApp (con código de país y área).
                </LegalBullet>
                <LegalBullet icon='tabler:message-circle' color='warning.main'>
                  También podés solicitarlo directamente escribiendo por nuestro WhatsApp oficial con el mensaje:{' '}
                  <em>&ldquo;Solicito eliminar mis datos personales&rdquo;</em>.
                </LegalBullet>
                <LegalBullet icon='tabler:clock-check' color='warning.main'>
                  Plazo de atención: procesaremos la baja o anonimización dentro de un máximo de 10 días hábiles y te enviaremos
                  confirmación por el mismo medio, exceptuando únicamente los registros que deban conservarse por obligación legal
                  o fiscal vigente.
                </LegalBullet>
              </List>
            </Box>

            <Divider sx={{ my: 4 }} />

            {/* 7. Términos de uso resumidos */}
            <Box sx={{ mb: 2 }}>
              <LegalSectionHeading id='terminos-de-uso' icon='tabler:file-text' title='7. Términos de Uso Resumidos' />
              <Typography variant='body2' sx={{ color: 'text.secondary', lineHeight: 1.75, mb: 2 }}>
                El uso de los canales de atención de <strong>{LEGAL_COMPANY.legalName}</strong> y del sistema{' '}
                <strong>{themeConfig.templateName}</strong> implica la aceptación de las siguientes condiciones generales:
              </Typography>
              <List dense disablePadding>
                <LegalBullet icon='tabler:point' color='text.secondary'>
                  Uso legítimo: los canales de WhatsApp y la plataforma web están destinados exclusivamente a consultas de soporte
                  técnico, gestión de equipos, insumos y gestiones administrativas vinculadas a Help Copies S.R.L.
                </LegalBullet>
                <LegalBullet icon='tabler:point' color='text.secondary'>
                  Alcance del asistente automático: las indicaciones brindadas por el asistente de IA son de orientación inicial;
                  los diagnósticos definitivos, presupuestos y horarios de visita técnica son confirmados únicamente por personal
                  de Help Copies S.R.L.
                </LegalBullet>
                <LegalBullet icon='tabler:point' color='text.secondary'>
                  Modificaciones y jurisdicción: Help Copies S.R.L. podrá actualizar estos términos y políticas para adecuarlos a
                  mejoras operativas o cambios normativos. Toda controversia se regirá por las leyes de la República Argentina,
                  con jurisdicción en los tribunales ordinarios de Mar del Plata.
                </LegalBullet>
              </List>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </>
  )
}

PrivacyPolicyPage.getLayout = (page: ReactNode) => <PublicLegalLayout>{page}</PublicLegalLayout>
PrivacyPolicyPage.authGuard = false
PrivacyPolicyPage.guestGuard = false

export default HAS_BACKEND ? PrivacyPolicyPage : DemoPrivacyNotice
