import authConfig from './auth'

const DEMO_TOKEN = 'demo'

/** La demo funciona en el navegador con datos inventados, sin backend. */
export const isDemoSession = () =>
  typeof window !== 'undefined' && window.localStorage.getItem(authConfig.storageTokenKeyName) === DEMO_TOKEN

export const startDemoSession = () => window.localStorage.setItem(authConfig.storageTokenKeyName, DEMO_TOKEN)
