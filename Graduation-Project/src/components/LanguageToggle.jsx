import { Globe } from 'lucide-react'
import { useSettings } from '@/hooks/useSettings'
import { cn } from '@/utils/cn'

export function LanguageToggle({ variant = 'default', className = '' }) {
  const { lang, setLang, t } = useSettings()
  const isArabic = lang === 'ar'

  return (
    <button
      type="button"
      onClick={() => setLang(isArabic ? 'en' : 'ar')}
      title={t('common', 'switchLanguage')}
      aria-label={t('common', 'switchLanguage')}
      className={cn(
        'inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition cursor-pointer',
        variant === 'darkNavbar'
          ? 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
          : 'border-slate-200 bg-white text-slate-700 shadow-xs hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:bg-slate-700',
        className
      )}
    >
      <Globe className="h-3.5 w-3.5 text-[#0d9488] dark:text-[#2dd4bf]" />
      <span>{isArabic ? 'EN' : 'عربي'}</span>
    </button>
  )
}
