import { useEffect, useEffectEvent, useSyncExternalStore } from 'react'
import { io, Socket } from 'socket.io-client'
import authConfig from 'src/configs/auth'
import { isDemoSession } from 'src/configs/session'

export interface UseSocketOptions {
  token?: string
  onNewMessage?: (data: any) => void
  onMessageSent?: (data: any) => void
  onMessageStatus?: (data: any) => void
  onNotification?: (data: any) => void
  onConversationUpdated?: (data: any) => void
  onErpSyncProgress?: (data: any) => void
}

type SocketHandlers = Omit<UseSocketOptions, 'token'>

/** Evento del servidor → callback de quien usa el hook. */
const EVENT_HANDLERS: Record<string, keyof SocketHandlers> = {
  'chat:new_message': 'onNewMessage',
  'chat:message_sent': 'onMessageSent',
  'chat:message_status': 'onMessageStatus',
  'notification:new': 'onNotification',
  'chat:conversation_updated': 'onConversationUpdated',
  'erp:sync_progress': 'onErpSyncProgress'
}

/** Eventos que cambian el estado de conexión ('connected' lo emite el servidor tras autenticar). */
const STATUS_EVENTS = ['connect', 'connected', 'disconnect', 'connect_error'] as const

let globalSocket: Socket | null = null
let currentSocketToken: string | null = null

// ** Estado de conexión como store externo (useSyncExternalStore): avisa a los suscriptores
// cuando el socket global se conecta, se desconecta o se reemplaza.
const statusListeners = new Set<() => void>()
const notifyStatus = () => statusListeners.forEach(listener => listener())

const subscribeStatus = (listener: () => void) => {
  statusListeners.add(listener)

  return () => {
    statusListeners.delete(listener)
  }
}

const getConnectedSnapshot = () => Boolean(globalSocket?.connected)
const getServerConnectedSnapshot = () => false

export function disconnectGlobalSocket() {
  if (globalSocket) {
    globalSocket.removeAllListeners()
    globalSocket.disconnect()
    globalSocket = null
    currentSocketToken = null
    notifyStatus()
  }
}

const ensureGlobalSocket = (wsUrl: string, activeToken: string): Socket => {
  if (globalSocket && currentSocketToken !== activeToken) disconnectGlobalSocket()
  if (globalSocket) return globalSocket

  currentSocketToken = activeToken
  globalSocket = io(wsUrl, {
    transports: ['polling', 'websocket'],
    upgrade: true,
    auth: { token: activeToken },
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 3,
    reconnectionDelay: 5000,
    timeout: 10000
  })
  globalSocket.on('disconnect', reason => {
    if (reason === 'io server disconnect') globalSocket?.disconnect()
  })
  globalSocket.on('auth_error', () => disconnectGlobalSocket())
  STATUS_EVENTS.forEach(event => globalSocket?.on(event, notifyStatus))
  notifyStatus()

  return globalSocket
}

/**
 * Socket compartido de toda la app. Cada componente que usa el hook se suscribe con sus propios
 * callbacks y se desuscribe al desmontarse, así todos reciben los eventos sin importar el orden de montaje.
 */
export function useSocket(options: UseSocketOptions = {}) {
  const { token, ...handlers } = options
  const isConnected = useSyncExternalStore(subscribeStatus, getConnectedSnapshot, getServerConnectedSnapshot)

  // Siempre invoca los callbacks del último render, sin volver a suscribir el socket
  const dispatch = useEffectEvent((key: keyof SocketHandlers, data: any) => handlers[key]?.(data))

  useEffect(() => {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL
    const activeToken = token || window.localStorage.getItem(authConfig.storageTokenKeyName)

    if (!wsUrl || !activeToken || isDemoSession()) {
      if (!activeToken) disconnectGlobalSocket()

      return
    }

    const shared = ensureGlobalSocket(wsUrl, activeToken)
    const listeners = Object.entries(EVENT_HANDLERS).map(([event, key]) => {
      const listener = (data: any) => dispatch(key, data)
      shared.on(event, listener)

      return [event, listener] as const
    })

    return () => {
      listeners.forEach(([event, listener]) => shared.off(event, listener))
    }
  }, [token])

  return { isConnected }
}
