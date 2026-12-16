import { Activity } from 'lucide-react'
import { UserMenuButton } from '@/components/UserMenuButton'
import { useSettings } from '@/hooks/useSettings'

export function PatientNavbar({ onTabChange, hasActiveBooking }) {
  const { t } = useSettings()

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-[#0c171d]/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onTabChange('book')}
          className="flex items-center gap-2.5 text-start cursor-pointer"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0d9488] text-white shadow-sm">
            <Activity className="h-5 w-5" strokeWidth={2.4} />
          </span>
          <div>
            <div className="text-lg font-extrabold leading-none tracking-tight">
              <span className="text-slate-900 dark:text-white">Medi</span>
              <span className="text-[#0d9488] dark:text-[#2dd4bf]">Queue</span>
            </div>
            <p className="mt-0.5 text-[10.5px] font-medium text-slate-400">
              {t('patient', 'portalTagline')}
            </p>
          </div>
        </button>

        <UserMenuButton
          onOpenProfile={() => onTabChange('profile')}
          onOpenQueue={() => onTabChange('queue')}
          hasActiveBooking={hasActiveBooking}
        />
      </div>
    </header>
  )
}
