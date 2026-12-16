import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  LANG_STORAGE_KEY,
  NOTIF_PREFS_STORAGE_KEY,
  playAlertChime,
  SettingsContext,
  THEME_STORAGE_KEY,
} from '@/context/settingsContext'
import { getTranslation } from '@/i18n/translations'

function readInitialTheme() {
  if (typeof window === 'undefined') return 'light'
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
  if (saved === 'dark' || saved === 'light') return saved
  return 'light'
}

function readInitialLang() {
  if (typeof window === 'undefined') return 'en'
  const saved = window.localStorage.getItem(LANG_STORAGE_KEY)
  if (saved === 'ar' || saved === 'en') return saved
  return 'en'
}

function readInitialNotificationPrefs() {
  if (typeof window === 'undefined') {
    return { alertThreshold: 1, alertSoundEnabled: true }
  }
  try {
    const raw = window.localStorage.getItem(NOTIF_PREFS_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return {
        alertThreshold: parsed.alertThreshold === 2 ? 2 : 1,
        alertSoundEnabled: parsed.alertSoundEnabled !== false,
      }
    }
  } catch {
  }
  return { alertThreshold: 1, alertSoundEnabled: true }
}

export function SettingsProvider({ children }) {
  const [theme, setThemeState] = useState(readInitialTheme)
  const [lang, setLangState] = useState(readInitialLang)
  const [notificationPrefs, setNotificationPrefs] = useState(readInitialNotificationPrefs)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
  }, [theme])

  useEffect(() => {
    const root = document.documentElement
    root.lang = lang
    root.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.title =
      lang === 'ar'
        ? 'MediQueue — حجز العيادات ومتابعة الدور المباشر'
        : 'MediQueue — Smart Clinic & Queue Management'
    window.localStorage.setItem(LANG_STORAGE_KEY, lang)
  }, [lang])

  useEffect(() => {
    window.localStorage.setItem(NOTIF_PREFS_STORAGE_KEY, JSON.stringify(notificationPrefs))
  }, [notificationPrefs])

  const setTheme = useCallback((nextTheme) => {
    setThemeState(nextTheme === 'dark' ? 'dark' : 'light')
  }, [])

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  const setLang = useCallback((nextLang) => {
    setLangState(nextLang === 'ar' ? 'ar' : 'en')
  }, [])

  const updateNotificationPrefs = useCallback((partial) => {
    setNotificationPrefs((prev) => ({
      alertThreshold:
        partial.alertThreshold === 2
          ? 2
          : partial.alertThreshold === 1
            ? 1
            : prev.alertThreshold,
      alertSoundEnabled:
        typeof partial.alertSoundEnabled === 'boolean'
          ? partial.alertSoundEnabled
          : prev.alertSoundEnabled,
    }))
  }, [])

  const t = useCallback((section, key) => getTranslation(lang, section, key), [lang])

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === 'dark',
      setTheme,
      toggleTheme,

      lang,
      isRTL: lang === 'ar',
      setLang,
      t,

      notificationPrefs,
      updateNotificationPrefs,
      playAlertChime,
    }),
    [theme, setTheme, toggleTheme, lang, setLang, t, notificationPrefs, updateNotificationPrefs]
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
