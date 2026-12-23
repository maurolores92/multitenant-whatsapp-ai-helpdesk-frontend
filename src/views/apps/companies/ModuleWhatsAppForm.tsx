// ** React Imports
import { useState, FormEvent } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'
import Divider from '@mui/material/Divider'
import Paper from '@mui/material/Paper'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import InputAdornment from '@mui/material/InputAdornment'
import CircularProgress from '@mui/material/CircularProgress'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Custom Components
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'

// ** API & Types
import api from 'src/configs/api'
import { WhatsAppAgentItem } from './types'
import { useMetaEmbeddedSignup } from './useMetaEmbeddedSignup'

interface Props {
  module: WhatsAppAgentItem
  onSaved: () => Promise<void>
}

/** Credenciales de Meta WhatsApp Cloud API de un módulo (su propia línea). */
const ModuleWhatsAppForm = ({ module, onSaved }: Props) => {
  const [form, setForm] = useState({
    whatsappPhoneNumberId: module.whatsappPhoneNumberId || '',
    whatsappWabaId: module.whatsappWabaId || '',
    whatsappAccessToken: '',
    whatsappPhone: module.whatsappPhone || ''
  })
  const [showToken, setShowToken] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const { config: signupConfig, isLoadingConfig, isLinking, launchSignup } = useMetaEmbeddedSignup(
    module.id,
    async updated => {
      setForm({
        whatsappPhoneNumberId: updated.whatsappPhoneNumberId || '',
        whatsappWabaId: updated.whatsappWabaId || '',
        whatsappAccessToken: '',
        whatsappPhone: updated.whatsappPhone || ''
      })
      await onSaved()
    }
  )

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      const payload: Record<string, string> = {
        whatsappPhoneNumberId: form.whatsappPhoneNumberId,
        whatsappWabaId: form.whatsappWabaId,
        whatsappPhone: form.whatsappPhone
      }
      if (form.whatsappAccessToken.trim()) {
        payload.whatsappAccessToken = form.whatsappAccessToken.trim()
      }

      await api.patch(`/agents/${module.id}/whatsapp-config`, payload)
      toast.success(`Línea WhatsApp actualizada para ${module.name}`)
      await onSaved()
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Error al guardar configuración')
    } finally {
      setIsSaving(false)
    }
  }

  // El webhook lo recibe el backend (no el dominio del frontend)
  const webhookUrl = `${api.defaults.baseURL}/whatsapp/webhook`

  return (
    <Box component='form' onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Paper variant='outlined' sx={{ p: 3 }}>
        <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1 }}>
          Vincular WhatsApp Business por QR (Coexistencia)
        </Typography>
        <Typography variant='caption' sx={{ display: 'block', color: 'text.secondary', mb: 2 }}>
          Conectá el número de WhatsApp Business de tu celular escaneando el código QR oficial de Meta para usarlo en
          simultáneo desde el teléfono y este CRM.
        </Typography>

        {!isLoadingConfig && signupConfig && !signupConfig.isSecretConfigured && (
          <Alert severity='warning' sx={{ mb: 2 }}>
            <Typography variant='caption'>
              Falta configurar <strong>META_APP_SECRET</strong> en las variables de entorno del backend (Coolify) antes de
              escanear el QR.
            </Typography>
          </Alert>
        )}

        <Button
          type='button'
          variant='contained'
          color='primary'
          disabled={isLoadingConfig || isLinking || !signupConfig?.appId || !signupConfig?.configId}
          startIcon={isLinking ? <CircularProgress size={18} color='inherit' /> : <Icon icon='tabler:qrcode' />}
          onClick={launchSignup}
        >
          {isLinking ? 'Esperando autorización de Meta...' : 'Vincular con QR (Coexistencia Meta)'}
        </Button>
      </Paper>

      <Divider>
        <Typography variant='caption' sx={{ color: 'text.disabled' }}>
          O configuración manual
        </Typography>
      </Divider>

      <Alert severity='info'>
        <Typography variant='caption'>
          Los mensajes que lleguen a este número (según su identificador del número de teléfono) se enrutan a este módulo.
        </Typography>
      </Alert>

      <CustomTextField
        fullWidth
        label='Identificador del número de teléfono'
        placeholder='Ej: 102938475610293'
        helperText='En WhatsApp Manager > Números de teléfono, debajo del número (en la API: Phone Number ID)'
        value={form.whatsappPhoneNumberId}
        onChange={e => setForm({ ...form, whatsappPhoneNumberId: e.target.value })}
        slotProps={{ input: {
          startAdornment: (
            <InputAdornment position='start'>
              <Icon icon='tabler:key' fontSize='1.125rem' />
            </InputAdornment>
          )
        } }}
      />

      <CustomTextField
        fullWidth
        label='Identificador de la cuenta de WhatsApp Business'
        placeholder='Ej: 987654321098765'
        helperText='En WhatsApp Manager > Resumen de la cuenta (en la API: WABA ID). Se usa para leer las plantillas'
        value={form.whatsappWabaId}
        onChange={e => setForm({ ...form, whatsappWabaId: e.target.value })}
      />

      <CustomTextField
        fullWidth
        label='Token de acceso permanente (usuario del sistema)'
        type={showToken ? 'text' : 'password'}
        placeholder={module.hasWhatsAppToken ? 'Token guardado (escribí uno nuevo solo para reemplazarlo)' : 'EAA...'}
        value={form.whatsappAccessToken}
        onChange={e => setForm({ ...form, whatsappAccessToken: e.target.value })}
        slotProps={{ input: {
          endAdornment: (
            <InputAdornment position='end'>
              <IconButton
                size='small'
                edge='end'
                aria-label={showToken ? 'Ocultar token' : 'Mostrar token'}
                onClick={() => setShowToken(!showToken)}
              >
                <Icon icon={showToken ? 'tabler:eye-off' : 'tabler:eye'} fontSize='1.125rem' />
              </IconButton>
            </InputAdornment>
          )
        } }}
      />

      <CustomTextField
        fullWidth
        label='Número Telefónico Visible'
        placeholder='Ej: +54 9 11 5555-0199'
        value={form.whatsappPhone}
        onChange={e => setForm({ ...form, whatsappPhone: e.target.value })}
        slotProps={{ input: {
          startAdornment: (
            <InputAdornment position='start'>
              <Icon icon='tabler:phone' fontSize='1.125rem' />
            </InputAdornment>
          )
        } }}
      />

      <Paper variant='outlined' sx={{ p: 3 }}>
        <Typography variant='subtitle2' sx={{ fontWeight: 700, mb: 1 }}>
          Datos para Webhook en Meta Developers (compartido para todos los módulos):
        </Typography>
        <Typography variant='caption' sx={{ display: 'block', color: 'text.secondary' }}>
          <strong>Callback URL:</strong> <code>{webhookUrl}</code>
        </Typography>
        <Typography variant='caption' sx={{ display: 'block', color: 'text.secondary' }}>
          <strong>Verify Token:</strong> el valor de <code>META_WEBHOOK_VERIFY_TOKEN</code> configurado en el
          servidor del backend
        </Typography>
      </Paper>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button type='submit' variant='contained' color='success' disabled={isSaving}>
          {isSaving ? <CircularProgress size={20} color='inherit' /> : 'Guardar Línea'}
        </Button>
      </Box>
    </Box>
  )
}

export default ModuleWhatsAppForm
