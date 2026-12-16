import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Activity, ArrowLeft, ArrowRight, Check, Stethoscope, User } from 'lucide-react'
import { LanguageToggle } from '@/components/LanguageToggle'
import { ThemeToggle } from '@/components/ThemeToggle'
import { useSettings } from '@/hooks/useSettings'
import { cn } from '@/utils/cn'

export function RoleSelectPage() {
  const navigate = useNavigate()
  const { t, isRTL } = useSettings()
  const [selectedRole, setSelectedRole] = useState('patient')

  const BackArrow = isRTL ? ArrowRight : ArrowLeft

  const roles = [
    {
      id: 'patient',
      title: t('roleSelect', 'patientTitle'),
      subtitle: t('roleSelect', 'patientSubtitle'),
      cta: t('roleSelect', 'patientCta'),
      icon: User,
    },
    {
      id: 'assistant',
      title: t('roleSelect', 'doctorTitle'),
      subtitle: t('roleSelect', 'doctorSubtitle'),
      cta: t('roleSelect', 'doctorCta'),
      icon: Stethoscope,
    },
  ]

  const activeRole = roles.find((r) => r.id === selectedRole) || roles[0]

  const handleContinue = () => {
    navigate(`/auth?role=${selectedRole}&mode=signup`)
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f8f9f6] text-[#1e2522] transition-colors dark:bg-[#091217] dark:text-slate-100">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-6 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e9f5f1] text-[#15806a] dark:bg-[#0d9488]/20 dark:text-[#2dd4bf]">
            <Activity className="h-5 w-5" strokeWidth={2.4} />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-[#1e2623] dark:text-white">
            MediQueue
          </span>
        </Link>

        <div className="flex items-center gap-2.5">
          <LanguageToggle />
          <ThemeToggle />
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-[#dfe5e2] bg-white px-4 py-2 text-xs font-bold text-[#4a5752] shadow-xs transition hover:bg-[#f4f7f5] hover:text-[#1e2522] dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <BackArrow className="h-4 w-4" />
            <span>{t('common', 'backToHome')}</span>
          </Link>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-4 pt-2 pb-16 sm:px-6">
        <div className="w-full max-w-[680px] text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1e2522] sm:text-4xl dark:text-white">
            {t('roleSelect', 'welcomePrefix')}{' '}
            <span className="text-[#167e6a] dark:text-[#2dd4bf]">MediQueue</span>
          </h1>
          <p className="mt-2.5 text-sm font-medium text-[#64726d] sm:text-base dark:text-slate-400">
            {t('roleSelect', 'subtitle')}
          </p>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
            {roles.map((role) => {
              const Icon = role.icon
              const isSelected = selectedRole === role.id

              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedRole(role.id)}
                  className={cn(
                    'group relative flex flex-col items-center rounded-[26px] border-2 p-5 pb-7 text-center transition-all duration-200 cursor-pointer',
                    isSelected
                      ? 'border-[#167e6a] bg-[#f0fdfa] shadow-[0_0_36px_-6px_rgba(22,126,106,0.32)] dark:border-[#2dd4bf] dark:bg-[#0d262b] dark:shadow-[0_0_38px_-6px_rgba(45,212,191,0.35)]'
                      : 'border-[#e3e9e6] bg-white hover:border-[#b7d6cd] hover:shadow-md dark:border-slate-800 dark:bg-[#0f1c24] dark:hover:border-slate-700'
                  )}
                >
                  {isSelected && (
                    <span className="absolute top-3.5 end-3.5 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-[#167e6a] text-white shadow-md dark:bg-[#2dd4bf] dark:text-[#042325]">
                      <Check className="h-4 w-4" strokeWidth={3} />
                    </span>
                  )}

                  <div
                    className={cn(
                      'flex h-40 w-full items-center justify-center rounded-2xl border transition-colors duration-200',
                      isSelected
                        ? 'border-[#99f6e4] bg-[#e2f6f0] dark:border-[#2dd4bf]/30 dark:bg-[#14b8a6]/15'
                        : 'border-[#edf1ef] bg-[#f7faf9] group-hover:bg-[#f2f7f5] dark:border-slate-800 dark:bg-slate-900/70 dark:group-hover:bg-slate-900'
                    )}
                  >
                    <Icon
                      className={cn(
                        'h-11 w-11 transition-colors duration-200',
                        isSelected
                          ? 'text-[#167e6a] dark:text-[#2dd4bf]'
                          : 'text-slate-400 group-hover:text-slate-500 dark:text-slate-500 dark:group-hover:text-slate-300'
                      )}
                      strokeWidth={1.75}
                    />
                  </div>

                  <h2 className="mt-6 text-xl font-extrabold text-[#1e2522] dark:text-white">
                    {role.title}
                  </h2>
                  <p className="mt-1.5 text-xs font-medium text-[#64726d] sm:text-sm dark:text-slate-400">
                    {role.subtitle}
                  </p>
                </button>
              )
            })}
          </div>

          <div className="mt-9">
            <button
              type="button"
              onClick={handleContinue}
              className="inline-flex min-w-[230px] items-center justify-center rounded-full bg-[#167e6a] px-8 py-3.5 text-sm font-bold text-white shadow-[0_12px_28px_-6px_rgba(22,126,106,0.55)] transition hover:bg-[#116857] cursor-pointer"
            >
              {activeRole.cta}
            </button>
          </div>

          <p className="mt-5 text-xs font-medium text-[#64726d] sm:text-sm dark:text-slate-400">
            {t('roleSelect', 'alreadyHaveAccount')}{' '}
            <Link
              to="/login"
              className="font-bold text-[#167e6a] hover:underline dark:text-[#2dd4bf]"
            >
              {t('roleSelect', 'logInLink')}
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
