import axios from 'axios'
import authConfig from 'src/configs/auth'
import { isDemoSession } from 'src/configs/session'

const LOCAL_API = process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5000/api'
const API_URL = process.env.NEXT_PUBLIC_API_URL || LOCAL_API

/** Compilada sin API, la aplicación ofrece solo la demo. */
export const HAS_BACKEND = API_URL !== ''

const api = axios.create({
  baseURL: API_URL
})

api.interceptors.request.use(async config => {
  if (isDemoSession()) {
    // Se descarga solo si alguien entra a la demo
    const { demoAdapter } = await import('src/demo/adapter')
    config.adapter = demoAdapter

    return config
  }

  if (typeof window !== 'undefined') {
    const token =
      window.localStorage.getItem(authConfig.storageTokenKeyName) || window.localStorage.getItem('accessToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }

  return config
})

export default api
