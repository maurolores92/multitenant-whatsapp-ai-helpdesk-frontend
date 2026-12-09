import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import api from 'src/configs/api'
import { META_OAUTH_CHANNEL, META_OAUTH_MESSAGE_TYPE } from 'src/pages/whatsapp-oauth-callback'

export interface EmbeddedSignupConfig {
  appId: string
  configId: string
  apiVersion: string
  isSecretConfigured: boolean
}

interface SessionIdentifiers {
  wabaId?: string
  phoneNumberId?: string
  errorMessage?: string
}

const FINISH_EVENTS = new Set([
  'FINISH',
  'FINISH_ONLY_WABA',
  'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING',
  'FINISH_GRANT_ONLY_API_ACCESS'
])

/**
 * Carga la configuración de Meta Embedded Signup y abre el diálogo OAuth oficial de Meta
 * en ventana emergente con `redirect_uri` explícito (`/whatsapp-oauth-callback`) para evitar
 * desajustes de `xd_arbiter` (subcode 36008) al vincular WhatsApp Business por QR (Coexistencia).
 */
export const useMetaEmbeddedSignup = (
  agentId: string,
  onSuccess: (updatedAgent: {
    whatsappPhoneNumberId?: string | null
    whatsappWabaId?: string | null
    whatsappPhone?: string | null
    webhookSubscribed?: boolean
  }) => Promise<void> | void
) => {
  const [config, setConfig] = useState<EmbeddedSignupConfig | null>(null)
  const [isLoadingConfig, setIsLoadingConfig] = useState(true)
  const [isLinking, setIsLinking] = useState(false)
  const cleanupRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    let active = true
    api
      .get<EmbeddedSignupConfig>('/agents/whatsapp/embedded-signup-config')
      .then(res => {
        if (active) setConfig(res.data)
      })
      .catch(() => {
        if (active) setConfig(null)
      })
      .finally(() => {
        if (active) setIsLoadingConfig(false)
      })

    return () => {
      active = false
      cleanupRef.current?.()
    }
  }, [])

  const launchSignup = async () => {
    if (!config?.appId || !config?.configId) {
      toast.error('Falta configurar META_APP_ID o META_EMBEDDED_SIGNUP_CONFIG_ID en el backend')

      return
    }
    if (!config.isSecretConfigured) {
      toast.error('Falta configurar META_APP_SECRET en las variables de entorno del backend (Coolify)')

      return
    }

    cleanupRef.current?.()
    setIsLinking(true)

    const callbackUrl = `${window.location.origin}/whatsapp-oauth-callback`
    const state = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now())
    const apiVersion = config.apiVersion || 'v21.0'

    const oauthParams = new URLSearchParams({
      client_id: config.appId,
      redirect_uri: callbackUrl,
      response_type: 'code',
      config_id: config.configId,
      display: 'popup',
      state,
      extras: JSON.stringify({
        setup: {},
        featureType: 'whatsapp_business_app_onboarding',
        sessionInfoVersion: '3'
      })
    })

    const authUrl = `https://www.facebook.com/${apiVersion}/dialog/oauth?${oauthParams.toString()}`
    const popup = window.open(authUrl, 'meta_whatsapp_coexistence', 'width=640,height=760,scrollbars=yes,resizable=yes')

    if (!popup) {
      toast.error('El navegador bloqueó la ventana emergente. Permití popups para este sitio e intentá de nuevo.')
      setIsLinking(false)

      return
    }

    const sessionState: SessionIdentifiers = {}
    let handled = false
    let channel: BroadcastChannel | null = null
    let pollTimer: number | null = null
    let closeGraceTimer: number | null = null

    const cleanup = () => {
      window.removeEventListener('message', onWindowMessage)
      channel?.close()
      channel = null
      if (pollTimer !== null) window.clearInterval(pollTimer)
      if (closeGraceTimer !== null) window.clearTimeout(closeGraceTimer)
      cleanupRef.current = null
    }
    cleanupRef.current = cleanup

    const handleOAuthResult = async (payload: { code?: string; state?: string; error?: string }) => {
      if (handled) return
      if (payload.state && payload.state !== state) return
      handled = true
      cleanup()

      try {
        if (payload.error) {
          toast.error(payload.error)

          return
        }
        if (!payload.code) {
          toast.error(sessionState.errorMessage || 'Vinculación cancelada o incompleta')

          return
        }

        const res = await api.post(`/agents/${agentId}/whatsapp-embedded-signup`, {
          code: payload.code,
          wabaId: sessionState.wabaId,
          phoneNumberId: sessionState.phoneNumberId,
          redirectUri: callbackUrl
        })

        await onSuccess(res.data)
        toast.success(
          res.data?.webhookSubscribed
            ? 'WhatsApp Business vinculado en Coexistencia y webhooks suscriptos'
            : 'WhatsApp Business vinculado (verificá la suscripción de webhooks en Meta)'
        )
      } catch (err: any) {
        toast.error(err?.response?.data?.message || 'Error al vincular WhatsApp Business con Meta')
      } finally {
        setIsLinking(false)
      }
    }

    const onWindowMessage = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.data?.type === META_OAUTH_MESSAGE_TYPE) {
        void handleOAuthResult(event.data)

        return
      }

      if (typeof event.origin !== 'string' || !event.origin.endsWith('facebook.com')) return

      let payload: any = null
      try {
        payload = typeof event.data === 'string' ? JSON.parse(event.data) : event.data
      } catch {
        return
      }

      if (payload?.type !== 'WA_EMBEDDED_SIGNUP') return

      if (FINISH_EVENTS.has(payload.event)) {
        sessionState.wabaId = payload.data?.waba_id
        sessionState.phoneNumberId = payload.data?.phone_number_id
      } else if (payload.event === 'ERROR') {
        sessionState.errorMessage = payload.data?.error_message || 'Error en la ventana de Meta'
      }
    }

    window.addEventListener('message', onWindowMessage)

    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(META_OAUTH_CHANNEL)
      channel.onmessage = ev => {
        if (ev.data?.type === META_OAUTH_MESSAGE_TYPE) {
          void handleOAuthResult(ev.data)
        }
      }
    }

    pollTimer = window.setInterval(() => {
      if (popup.closed && !handled) {
        if (pollTimer !== null) {
          window.clearInterval(pollTimer)
          pollTimer = null
        }
        closeGraceTimer = window.setTimeout(() => {
          if (!handled) {
            handled = true
            cleanup()
            setIsLinking(false)
            toast(sessionState.errorMessage || 'Ventana de vinculación cerrada antes de completar')
          }
        }, 800)
      }
    }, 400)
  }

  return { config, isLoadingConfig, isLinking, launchSignup }
}
