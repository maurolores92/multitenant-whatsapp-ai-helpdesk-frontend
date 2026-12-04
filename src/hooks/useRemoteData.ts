// ** React Imports
import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'

interface RemoteStatus {
  requestId: string
  error?: unknown
}

/**
 * Carga datos del servidor cuando cambia `requestKey` (null = no cargar) y al llamar a `reload()`.
 *
 * - El pedido se hace dentro del efecto y descarta respuestas viejas: si la clave cambia antes de que
 *   llegue la respuesta anterior, esa respuesta no pisa a la nueva.
 * - `isLoading` se deriva (clave pedida distinta de la cargada): no hace falta setState síncrono en el efecto.
 * - `data` conserva la última respuesta exitosa: si una recarga falla, sigue mostrándose lo anterior y
 *   `error` indica la falla (el fetcher puede mostrar el toast y relanzar el error).
 * - `onData` permite inicializar estado local editable (formularios, selección) cuando llegan los datos.
 * - `reload()` devuelve una promesa que se resuelve cuando llegan los datos recargados.
 */
export const useRemoteData = <T>(
  requestKey: string | null,
  fetcher: () => Promise<T>,
  onData?: (data: T) => void
) => {
  const [version, setVersion] = useState(0)
  const [data, setData] = useState<T | undefined>(undefined)
  const [status, setStatus] = useState<RemoteStatus | null>(null)
  const pendingReloads = useRef<Array<() => void>>([])

  const requestId = requestKey === null ? null : `${version}:${requestKey}`

  const runFetcher = useEffectEvent(() => fetcher())
  const handleData = useEffectEvent((data: T) => onData?.(data))

  useEffect(() => {
    if (requestId === null) {
      pendingReloads.current.splice(0).forEach(resolve => resolve())

      return
    }

    let ignore = false

    const resolveReloads = () => pendingReloads.current.splice(0).forEach(resolve => resolve())

    runFetcher().then(
      next => {
        if (ignore) return
        setData(() => next)
        setStatus({ requestId })
        handleData(next)
        resolveReloads()
      },
      error => {
        if (ignore) return
        setStatus({ requestId, error })
        resolveReloads()
      }
    )

    return () => {
      ignore = true
    }
  }, [requestId])

  const reload = useCallback(
    () =>
      new Promise<void>(resolve => {
        pendingReloads.current.push(resolve)
        setVersion(current => current + 1)
      }),
    []
  )

  const isCurrent = status !== null && status.requestId === requestId

  return {
    data,
    error: isCurrent ? status.error : undefined,
    isLoading: requestId !== null && !isCurrent,
    reload
  }
}
