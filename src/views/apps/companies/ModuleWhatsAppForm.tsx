// ** React Imports
import { useState, FormEvent } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'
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

  const webhookUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/api/whatsapp/webhook` : '/api/whatsapp/webhook'

  return (
    <Box component='form' onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Alert severity='info'>
        <Typography variant='caption'>
          Los mensajes que lleguen a este Phone Number ID se enrutan a este módulo y a su IA.
        </Typography>
      </Alert>

      <CustomTextField
        fullWidth
        label='WhatsApp Phone Number ID'
        placeholder='Ej: 102938475610293'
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
        label='WhatsApp Business Account ID (WABA ID)'
        placeholder='Ej: 987654321098765'
        value={form.whatsappWabaId}
        onChange={e => setForm({ ...form, whatsappWabaId: e.target.value })}
      />

      <CustomTextField
        fullWidth
        label='System User Permanent Access Token'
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
          <strong>Verify Token:</strong> <code>meta_webhook_verify_token_whatsapp_crm</code>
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
