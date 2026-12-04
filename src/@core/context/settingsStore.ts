// ** ThemeConfig Import
import themeConfig from 'src/configs/themeConfig'

// ** Types Import
import type { Settings } from './settingsContext'

export const initialSettings: Settings = {
  themeColor: 'primary',
  mode: themeConfig.mode,
  skin: themeConfig.skin,
  footer: themeConfig.footer,
  layout: themeConfig.layout,
  lastLayout: themeConfig.layout,
  direction: themeConfig.direction,
  navHidden: themeConfig.navHidden,
  appBarBlur: themeConfig.appBarBlur,
  navCollapsed: themeConfig.navCollapsed,
  contentWidth: themeConfig.contentWidth,
  toastPosition: themeConfig.toastPosition,
  verticalNavToggleType: themeConfig.verticalNavToggleType,
  appBar: themeConfig.layout === 'horizontal' && themeConfig.appBar === 'hidden' ? 'fixed' : themeConfig.appBar
}

// Valores fijos de la app: se imponen siempre, aunque el navegador tenga otros guardados
const staticSettings = {
  mode: initialSettings.mode,
  skin: initialSettings.skin,
  contentWidth: initialSettings.contentWidth,
  appBar: initialSettings.appBar,
  footer: initialSettings.footer,
  layout: initialSettings.layout,
  navHidden: initialSettings.navHidden,
  lastLayout: initialSettings.lastLayout,
  toastPosition: initialSettings.toastPosition
}

const THEME_SETTINGS_VERSION = 'helpdesk-vertical-light-boxed-v3'

const restoreSettings = (): Settings | null => {
  let settings = null

  try {
    const storedData: string | null = window.localStorage.getItem('settings')

    if (storedData) {
      const parsed = JSON.parse(storedData)
      if (parsed?.themeVersion === THEME_SETTINGS_VERSION) {
        settings = { ...parsed, ...staticSettings }
      } else {
        settings = initialSettings
        storeSettings(initialSettings)
      }
    } else {
      settings = initialSettings
    }
  } catch (err) {
    console.error(err)
  }

  return settings
}

// Guarda en localStorage solo las preferencias del usuario (los valores fijos se descartan)
const storeSettings = (settings: Settings) => {
  const initSettings: Partial<Settings> & { themeVersion: string } = { ...settings, themeVersion: THEME_SETTINGS_VERSION }

  delete initSettings.mode
  delete initSettings.skin
  delete initSettings.contentWidth
  delete initSettings.appBar
  delete initSettings.footer
  delete initSettings.layout
  delete initSettings.navHidden
  delete initSettings.lastLayout
  delete initSettings.toastPosition
  window.localStorage.setItem('settings', JSON.stringify(initSettings))
}

/** En el layout horizontal no se admiten el modo semi-dark ni el appBar oculto. */
const applyLayoutRules = (settings: Settings): Settings => {
  if (settings.layout !== 'horizontal') return settings

  return {
    ...settings,
    ...(settings.mode === 'semi-dark' && { mode: 'light' }),
    ...(settings.appBar === 'hidden' && { appBar: 'fixed' })
  }
}

// ** Store de configuración para useSyncExternalStore: se restaura de localStorage al primer uso
// en el navegador; en el servidor (y durante la hidratación) se usa la configuración inicial.
let currentSettings: Settings | null = null
const listeners = new Set<() => void>()

export const subscribeSettings = (listener: () => void) => {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export const getSettingsSnapshot = (): Settings => {
  if (!currentSettings) currentSettings = applyLayoutRules(restoreSettings() ?? initialSettings)

  return currentSettings
}

export const getServerSettingsSnapshot = (): Settings => initialSettings

export const saveSettingsToStore = (updatedSettings: Settings) => {
  currentSettings = applyLayoutRules(updatedSettings)
  storeSettings(currentSettings)
  listeners.forEach(listener => listener())
}
