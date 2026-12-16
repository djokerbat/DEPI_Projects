import { Moon, Sun } from 'lucide-react'
import { useSettings } from '@/hooks/useSettings'
import { useTheme } from '@/hooks/useTheme'
import { cn } from '@/utils/cn'

export function ThemeToggle({ variant = 'default', className = '' }) {
  const { isDark, toggleTheme } = useTheme()
  const { t } = useSettings()
  const label = isDark ? t('common', 'switchToLight') : t('common', 'switchToDark')

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={label}
      aria-label={label}
      className={cn(
        'inline-flex h-9 w-9 items-center justify-center rounded-xl border transition cursor-pointer',
        variant === 'darkNavbar'
          ? 'border-white/15 bg-white/5 text-amber-300 hover:bg-white/10'
          : 'border-slate-200 bg-white text-slate-600 shadow-xs hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/90 dark:text-amber-300 dark:hover:bg-slate-700',
        className
      )}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  )
}
