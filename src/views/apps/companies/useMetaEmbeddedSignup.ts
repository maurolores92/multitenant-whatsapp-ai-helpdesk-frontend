import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import api from 'src/configs/api'
import { captureOAuthRedirectUri } from './captureOAuthRedirectUri'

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

declare global {
  interface Window {
    FB?: {
      init: (params: Record<string, any>) => void
      login: (callback: (response: any) => void, options: Record<string, any>) => void
    }
    fbAsyncInit?: () => void
  }
}

const FINISH_EVENTS = new Set([
  'FINISH',
  'FINISH_ONLY_WABA',
  'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING',
  'FINISH_GRANT_ONLY_API_ACCESS'
])

const loadFacebookSdk = (appId: string, apiVersion: string): Promise<NonNullable<Window['FB']>> =>
  new Promise((resolve, reject) => {
    const initSdk = () => {
      if (!window.FB) {
        reject(new Error('El SDK de Facebook no se inicializó correctamente'))

        return
      }
      window.FB.init({
        appId,
        autoLogAppEvents: true,
        xfbml: true,
        version: apiVersion || 'v27.0'
      })
      resolve(window.FB)
    }

    if (window.FB) {
      initSdk()

      return
    }

    window.fbAsyncInit = initSdk

    if (document.getElementById('facebook-jssdk')) return

    const script = document.createElement('script')
    script.id = 'facebook-jssdk'
    script.src = 'https://connect.facebook.net/es_LA/sdk.js'
    script.async = true
    script.defer = true
    script.onerror = () => reject(new Error('No se pudo descargar el SDK de Facebook (connect.facebook.net)'))
    document.body.appendChild(script)
  })

/**
 * Carga la configuración de Meta Embedded Signup y lanza el popup oficial de Facebook SDK (`FB.login`)
 * con `whatsapp_business_app_onboarding` para mostrar el QR de Coexistencia.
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

    setIsLinking(true)
    try {
      const FB = await loadFacebookSdk(config.appId, config.apiVersion)

      const sessionState: SessionIdentifiers = {}
      let resolveSession: (() => void) | null = null
      const sessionReady = new Promise<void>(resolve => {
        resolveSession = resolve
      })

      const onWindowMessage = (event: MessageEvent) => {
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
          resolveSession?.()
        } else if (payload.event === 'ERROR') {
          sessionState.errorMessage = payload.data?.error_message || 'Error en la ventana de Meta'
          resolveSession?.()
        } else if (payload.event === 'CANCEL') {
          resolveSession?.()
        }
      }

      window.addEventListener('message', onWindowMessage)

      const finishCodeExchange = async (response: any) => {
        try {
          const code = response?.authResponse?.code
          if (!code) {
            if (sessionState.errorMessage) {
              toast.error(sessionState.errorMessage)
            } else {
              toast('Vinculación cancelada o incompleta')
            }

            return
          }

          await Promise.race([sessionReady, new Promise(resolve => setTimeout(resolve, 1500))])

          const redirectUriCandidates = Array.from(
            new Set([
              `${window.location.origin}${window.location.pathname}`,
              `${window.location.origin}/`,
              window.location.origin
            ])
          )

          const res = await api.post(`/agents/${agentId}/whatsapp-embedded-signup`, {
            code,
            wabaId: sessionState.wabaId,
            phoneNumberId: sessionState.phoneNumberId,
            redirectUri: oauthCapture.getRedirectUri(),
            redirectUriCandidates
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
          window.removeEventListener('message', onWindowMessage)
          setIsLinking(false)
        }
      }

      const oauthCapture = captureOAuthRedirectUri()

      // FB.login requiere callback síncrono (no pasar función async directa)
      try {
        FB.login(
          response => {
            void finishCodeExchange(response)
          },
          {
            config_id: config.configId,
            response_type: 'code',
            override_default_response_type: true,
            extras: {
              setup: {},
              featureType: 'whatsapp_business_app_onboarding',
              sessionInfoVersion: '3'
            }
          }
        )
      } finally {
        // El SDK abre la ventana dentro de FB.login: después ya no hace falta interceptar
        oauthCapture.restore()
      }
    } catch (err: any) {
      toast.error(err?.message || 'No se pudo iniciar la vinculación con Meta')
      setIsLinking(false)
    }
  }

  return { config, isLoadingConfig, isLinking, launchSignup }
}
