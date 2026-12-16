import { Link } from 'react-router-dom'
import { Activity, ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react'
import { LanguageToggle } from '@/components/LanguageToggle'
import { ThemeToggle } from '@/components/ThemeToggle'
import { useAuth } from '@/hooks/useAuth'
import { useSettings } from '@/hooks/useSettings'

export function LandingPage() {
  const { user } = useAuth()
  const { t, isRTL } = useSettings()
  const ForwardArrow = isRTL ? ArrowLeft : ArrowRight

  return (
    <div className="flex min-h-screen flex-col bg-[#f8f9f6] text-[#1e2522] transition-colors dark:bg-[#091217] dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-[#e8ece8] bg-[#fafbf9]/90 backdrop-blur-md transition-colors dark:border-slate-800/90 dark:bg-[#0c171d]/90">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-8">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e9f5f1] text-[#15806a] dark:bg-[#0d9488]/20 dark:text-[#2dd4bf]">
              <Activity className="h-6 w-6" strokeWidth={2.4} />
            </span>
            <div className="text-start">
              <div className="text-xl font-extrabold leading-none tracking-tight text-[#1e2623] dark:text-white">
                MediQueue
              </div>
              <p className="mt-1 text-[11px] font-medium text-[#6b7873] dark:text-slate-400">
                {t('common', 'brandTagline')}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle />
            <ThemeToggle />

            {user ? (
              <Link
                to={user.role === 'patient' ? '/patient' : '/assistant'}
                className="inline-flex items-center gap-2 rounded-xl bg-[#167e6a] px-4 py-2.5 text-xs font-bold text-white shadow-[0_8px_20px_-6px_rgba(22,126,106,0.45)] transition hover:bg-[#116857] sm:px-5 sm:text-sm"
              >
                <span>
                  {t('landing', 'goToDashboard')} ({user.name})
                </span>
                <ForwardArrow className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl border border-[#dfe5e2] bg-white px-4 py-2.5 text-xs font-bold text-[#28332f] shadow-xs transition hover:border-[#cbd5d0] hover:bg-[#f4f7f5] sm:px-5 sm:text-sm dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {t('landing', 'logIn')}
                </Link>
                <Link
                  to="/choose-role"
                  className="rounded-xl bg-[#167e6a] px-4 py-2.5 text-xs font-bold text-white shadow-[0_8px_20px_-6px_rgba(22,126,106,0.48)] transition hover:bg-[#116857] sm:px-5 sm:text-sm"
                >
                  {t('landing', 'createAccount')}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative flex flex-1 items-center overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 end-1/4 h-[460px] w-[460px] -translate-y-1/2 rounded-full bg-[#cceae0]/35 blur-3xl dark:bg-[#0d9488]/15"
        />

        <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-4 py-12 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:py-16">
          <div className="space-y-6 text-start lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#e9f4f0] px-4 py-1.5 text-xs font-bold text-[#146e5d] dark:border dark:border-[#2dd4bf]/20 dark:bg-[#0d9488]/15 dark:text-[#5eead4]">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              <span>{t('landing', 'badge')}</span>
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.2] tracking-tight text-[#1e2522] sm:text-5xl lg:text-[52px] dark:text-white">
              {t('landing', 'heroLine1')}
              <br />
              {t('landing', 'heroLine2')}
            </h1>

            <p className="max-w-lg text-base leading-8 text-[#5d6a65] sm:text-[17px] dark:text-slate-300">
              <span className="font-bold text-[#1e2522] dark:text-white">MediQueue</span>{' '}
              {t('landing', 'heroDescSuffix')}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-bold text-[#61706a] sm:text-sm dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[#167e6a] dark:text-[#2dd4bf]" strokeWidth={2.5} />
                {t('landing', 'instantBooking')}
              </span>
              <span className="text-[#c5d2cd] dark:text-slate-600">•</span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[#167e6a] dark:text-[#2dd4bf]" strokeWidth={2.5} />
                {t('landing', 'liveTracking')}
              </span>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-6 lg:justify-end">
            <div className="relative w-full max-w-[430px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-5 rounded-[40px] bg-gradient-to-tr from-[#b9e5d6]/55 via-[#d8efe7]/35 to-transparent blur-2xl dark:from-[#0d9488]/30 dark:via-[#14b8a6]/15"
              />

              <div className="relative aspect-square overflow-hidden rounded-[28px] border-[6px] border-white bg-[#ece8e1] shadow-[0_24px_60px_-18px_rgba(16,68,58,0.22)] dark:border-slate-800 dark:bg-slate-900 dark:shadow-[0_24px_60px_-18px_rgba(0,0,0,0.6)]">
                <img
                  src={`${import.meta.env.BASE_URL}images/hero-doctor.jpg`}
                  alt={t('landing', 'heroImageAlt')}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
