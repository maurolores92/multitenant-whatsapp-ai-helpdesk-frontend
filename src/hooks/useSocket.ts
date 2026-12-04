import { useEffect, useRef, useState } from 'react'
import { io, Socket } from 'socket.io-client'
import authConfig from 'src/configs/auth'

/* eslint-disable @typescript-eslint/no-explicit-any */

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

let globalSocket: Socket | null = null
let currentSocketToken: string | null = null

export function disconnectGlobalSocket() {
  if (globalSocket) {
    globalSocket.removeAllListeners()
    globalSocket.disconnect()
    globalSocket = null
    currentSocketToken = null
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

  return globalSocket
}

/**
 * Socket compartido de toda la app. Cada componente que usa el hook se suscribe con sus propios
 * callbacks y se desuscribe al desmontarse, así todos reciben los eventos sin importar el orden de montaje.
 */
export function useSocket(options: UseSocketOptions = {}) {
  const { token, ...handlers } = options
  const [socket, setSocket] = useState<Socket | null>(globalSocket)
  const [isConnected, setIsConnected] = useState<boolean>(() => Boolean(globalSocket?.connected))

  const handlersRef = useRef<SocketHandlers>(handlers)
  useEffect(() => {
    handlersRef.current = handlers
  })

  useEffect(() => {
    if (typeof window === 'undefined') return

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL
    const activeToken = token || window.localStorage.getItem(authConfig.storageTokenKeyName)

    if (!wsUrl || !activeToken) {
      if (!activeToken) disconnectGlobalSocket()
      setSocket(null)
      setIsConnected(false)

      return
    }

    const shared = ensureGlobalSocket(wsUrl, activeToken)
    setSocket(shared)
    setIsConnected(shared.connected)

    const markConnected = () => setIsConnected(true)
    const markDisconnected = () => setIsConnected(false)
    const listeners = Object.entries(EVENT_HANDLERS).map(([event, key]) => {
      const listener = (data: any) => handlersRef.current[key]?.(data)
      shared.on(event, listener)

      return [event, listener] as const
    })

    shared.on('connect', markConnected)
    shared.on('connected', markConnected)
    shared.on('disconnect', markDisconnected)
    shared.on('connect_error', markDisconnected)
    shared.on('auth_error', markDisconnected)

    return () => {
      listeners.forEach(([event, listener]) => shared.off(event, listener))
      shared.off('connect', markConnected)
      shared.off('connected', markConnected)
      shared.off('disconnect', markDisconnected)
      shared.off('connect_error', markDisconnected)
      shared.off('auth_error', markDisconnected)
    }
  }, [token])

  return {
    socket,
    isConnected
  }
}
