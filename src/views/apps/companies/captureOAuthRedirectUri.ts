/**
 * El SDK de Facebook genera un `redirect_uri` propio (xd_arbiter) en cada `FB.login` y no lo devuelve.
 * Meta exige ese mismo valor, sin cambios, para canjear el código (si no, error 36008), así que se lee
 * de la URL de la ventana de autorización en el momento en que el SDK la abre.
 */
const META_DIALOG_HOST = /(^|\.)facebook\.com$/

const readRedirectUri = (url?: string | URL): string | null => {
  try {
    const dialogUrl = new URL(String(url))

    return META_DIALOG_HOST.test(dialogUrl.hostname) ? dialogUrl.searchParams.get('redirect_uri') : null
  } catch {
    return null
  }
}

export const captureOAuthRedirectUri = () => {
  const originalOpen = window.open
  let redirectUri: string | undefined

  const patchedOpen: typeof window.open = (url, target, features) => {
    redirectUri = readRedirectUri(url) ?? redirectUri

    return originalOpen.call(window, url, target, features)
  }
  window.open = patchedOpen

  return {
    getRedirectUri: () => redirectUri,
    restore: () => {
      if (window.open === patchedOpen) window.open = originalOpen
    }
  }
}
