// ** Third Party Imports
import { AxiosAdapter, AxiosError, AxiosResponse } from 'axios'

// ** Demo
import { loadDatabase, saveDatabase } from './database'
import { DemoHttpError, handleDemoRequest } from './router'

const LATENCY_MS = 180

const parseBody = (data: unknown) => {
  if (typeof data !== 'string') return undefined

  return JSON.parse(data) as Record<string, unknown>
}

/** Adaptador de axios que responde desde el navegador. El resto de la app no sabe que está en modo demo. */
export const demoAdapter: AxiosAdapter = async config => {
  const respond = (status: number, data: unknown): AxiosResponse => ({
    data,
    status,
    statusText: '',
    headers: {},
    config
  })

  await new Promise(resolve => setTimeout(resolve, LATENCY_MS))

  try {
    const database = loadDatabase()
    const { pathname, searchParams } = new URL(config.url ?? '', 'http://demo')
    const result = handleDemoRequest(database, {
      method: config.method ?? 'get',
      path: pathname,
      params: { ...Object.fromEntries(searchParams), ...config.params },
      body: parseBody(config.data)
    })
    if (config.method !== 'get') saveDatabase(database)

    // Copia, para que la interfaz no comparta referencias con la "base de datos"
    return respond(200, structuredClone(result) ?? null)
  } catch (error) {
    if (!(error instanceof DemoHttpError)) throw error

    throw new AxiosError(
      error.message,
      AxiosError.ERR_BAD_REQUEST,
      config,
      null,
      respond(error.status, { message: error.message })
    )
  }
}
