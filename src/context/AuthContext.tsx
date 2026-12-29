// ** React Imports
import { createContext, useEffect, useState, ReactNode } from 'react'

// ** Next Import
import { useRouter } from 'next/router'

// ** Config & API
import api from 'src/configs/api'
import authConfig from 'src/configs/auth'
import { startDemoSession } from 'src/configs/session'
import getHomeRoute from 'src/layouts/components/acl/getHomeRoute'
import { disconnectGlobalSocket } from 'src/hooks/useSocket'

// ** Types
import { AuthValuesType, LoginParams, ErrCallbackType, UserDataType } from './types'

// ** Defaults
const defaultProvider: AuthValuesType = {
  user: null,
  loading: true,
  setUser: () => null,
  setLoading: () => Boolean,
  login: () => Promise.resolve(),
  enterDemo: () => Promise.resolve(),
  logout: () => Promise.resolve()
}

const AuthContext = createContext(defaultProvider)

type Props = {
  children: ReactNode
}

const clearAuthStorage = () => {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(authConfig.storageTokenKeyName)
  window.localStorage.removeItem(authConfig.storageUserKeyName)
  window.localStorage.removeItem('userData')
  window.localStorage.removeItem('accessToken')
  window.localStorage.removeItem('refreshToken')
  window.localStorage.removeItem('user')
}

const AuthProvider = ({ children }: Props) => {
  // ** States
  const [user, setUser] = useState<UserDataType | null>(defaultProvider.user)
  const [loading, setLoading] = useState<boolean>(defaultProvider.loading)

  // ** Hooks
  const router = useRouter()

  useEffect(() => {
    const initAuth = async (): Promise<void> => {
      const storedToken = window.localStorage.getItem(authConfig.storageTokenKeyName)
      if (storedToken) {
        setLoading(true)
        try {
          const response = await api.get(authConfig.meEndpoint)
          const data = response.data
          const userData: UserDataType = {
            ...data.user,
            fullName: data.user?.name,
            tenant: data.tenant || null,
            permissions: data.permissions || []
          }
          window.localStorage.setItem(authConfig.storageUserKeyName, JSON.stringify(userData))
          window.localStorage.setItem('userData', JSON.stringify(userData))
          setUser(userData)
          setLoading(false)
        } catch {
          disconnectGlobalSocket()
          clearAuthStorage()
          setUser(null)
          setLoading(false)
          if (!router.pathname.includes('login')) {
            router.replace('/login')
          }
        }
      } else {
        setLoading(false)
      }
    }

    initAuth()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const openSession = (data: any) => {
    const userData: UserDataType = {
      ...data.user,
      fullName: data.user?.name,
      tenant: data.tenant || null,
      permissions: data.permissions || []
    }

    window.localStorage.setItem(authConfig.storageUserKeyName, JSON.stringify(userData))
    window.localStorage.setItem('userData', JSON.stringify(userData))

    setUser(userData)

    const returnUrl = router.query.returnUrl
    const defaultHome = getHomeRoute(userData.role, userData.areas)
    const redirectURL = returnUrl && returnUrl !== '/' ? returnUrl : defaultHome

    router.replace(redirectURL as string)
  }

  const handleEnterDemo = async () => {
    startDemoSession()
    openSession((await api.get(authConfig.meEndpoint)).data)
  }

  const handleLogin = (params: LoginParams, errorCallback?: ErrCallbackType) => {
    api
      .post(authConfig.loginEndpoint, { email: params.email, password: params.password })
      .then(async response => {
        window.localStorage.setItem(authConfig.storageTokenKeyName, response.data.accessToken)
        openSession(response.data)
      })
      .catch(err => {
        if (errorCallback) {
          const message = err?.response?.data?.message || err?.message || 'Credenciales inválidas'
          errorCallback({ message: Array.isArray(message) ? message.join(', ') : message })
        }
      })
  }

  const handleLogout = () => {
    disconnectGlobalSocket()
    setUser(null)
    clearAuthStorage()
    router.push('/login')
  }

  const values = {
    user,
    loading,
    setUser,
    setLoading,
    login: handleLogin,
    enterDemo: handleEnterDemo,
    logout: handleLogout
  }

  return <AuthContext.Provider value={values}>{children}</AuthContext.Provider>
}

export { AuthContext, AuthProvider }
