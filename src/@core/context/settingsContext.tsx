// ** React Imports
import { createContext, ReactNode, useSyncExternalStore } from 'react'

// ** MUI Imports
import { Direction } from '@mui/material'

// ** Types Import
import { Skin, Mode, AppBar, Footer, ThemeColor, ContentWidth, VerticalNavToggle } from 'src/@core/layouts/types'

// ** Store
import {
  getServerSettingsSnapshot,
  getSettingsSnapshot,
  initialSettings,
  saveSettingsToStore,
  subscribeSettings
} from './settingsStore'

export type Settings = {
  skin: Skin
  mode: Mode
  appBar?: AppBar
  footer?: Footer
  navHidden?: boolean // navigation menu
  appBarBlur: boolean
  direction: Direction
  navCollapsed: boolean
  themeColor: ThemeColor
  contentWidth: ContentWidth
  layout?: 'vertical' | 'horizontal'
  lastLayout?: 'vertical' | 'horizontal'
  verticalNavToggleType: VerticalNavToggle
  toastPosition?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
}

export type PageSpecificSettings = {
  skin?: Skin
  mode?: Mode
  appBar?: AppBar
  footer?: Footer
  navHidden?: boolean // navigation menu
  appBarBlur?: boolean
  direction?: Direction
  navCollapsed?: boolean
  themeColor?: ThemeColor
  contentWidth?: ContentWidth
  layout?: 'vertical' | 'horizontal'
  lastLayout?: 'vertical' | 'horizontal'
  verticalNavToggleType?: VerticalNavToggle
  toastPosition?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
}
export type SettingsContextValue = {
  settings: Settings
  saveSettings: (updatedSettings: Settings) => void
}

interface SettingsProviderProps {
  children: ReactNode
  pageSettings?: PageSpecificSettings | void
}

// ** Create Context
export const SettingsContext = createContext<SettingsContextValue>({
  saveSettings: () => null,
  settings: initialSettings
})

export const SettingsProvider = ({ children, pageSettings }: SettingsProviderProps) => {
  const storedSettings = useSyncExternalStore(subscribeSettings, getSettingsSnapshot, getServerSettingsSnapshot)

  // Los ajustes propios de la página (setConfig) se aplican encima de los guardados
  const settings = pageSettings ? { ...storedSettings, ...pageSettings } : storedSettings

  return <SettingsContext.Provider value={{ settings, saveSettings: saveSettingsToStore }}>{children}</SettingsContext.Provider>
}

export const SettingsConsumer = SettingsContext.Consumer
