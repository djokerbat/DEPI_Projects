import { useSettings } from '@/hooks/useSettings'

export function useTheme() {
  const { theme, setTheme, toggleTheme, isDark } = useSettings()
  return { theme, setTheme, toggleTheme, isDark }
}
