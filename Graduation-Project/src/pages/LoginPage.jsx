import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Lock,
  Phone,
} from 'lucide-react'
import { LanguageToggle } from '@/components/LanguageToggle'
import { ThemeToggle } from '@/components/ThemeToggle'
import { useAuth } from '@/hooks/useAuth'
import { useSettings } from '@/hooks/useSettings'
import { translateErrorMessage } from '@/i18n/translations'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const { lang, isRTL, t } = useSettings()

  const resetSuccess = Boolean(location.state?.resetSuccess)
  const [phone, setPhone] = useState(location.state?.phone || '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const BackArrow = isRTL ? ArrowRight : ArrowLeft
  const ForwardChevron = isRTL ? ChevronLeft : ChevronRight

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    const cleanPhone = phone.trim()
    if (!cleanPhone) {
      setError(t('auth', 'errEnterPhone'))
      return
    }
    if (!/^01[0125]\d{8}$/.test(cleanPhone)) {
      setError(t('auth', 'errInvalidPhone'))
      return
    }
    if (!password.trim()) {
      setError(t('auth', 'errEnterPassword'))
      return
    }

    const result = login({ phone: cleanPhone, password })
    if (result?.error) {
      setError(translateErrorMessage(result.error, lang))
      return
    }

    navigate(result.user.role === 'assistant' ? '/assistant' : '/patient')
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8f9f6] p-4 transition-colors sm:p-6 dark:bg-[#091217]">
      <div className="w-full max-w-[430px]">
        <div className="mb-4 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-[#dfe5e2] bg-white px-4 py-2 text-xs font-bold text-[#4a5752] shadow-xs transition hover:bg-[#f4f7f5] hover:text-[#1e2522] dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <BackArrow className="h-4 w-4" />
            <span>{t('common', 'backToHome')}</span>
          </Link>

          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>

        <div className="rounded-[28px] border border-[#e6ebe8] bg-white p-7 shadow-[0_24px_60px_-20px_rgba(16,68,58,0.14)] sm:p-9 dark:border-slate-800 dark:bg-[#0f1c24] dark:shadow-black/40">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e9f5f1] text-[#15806a] dark:bg-[#0d9488]/20 dark:text-[#2dd4bf]">
              <Activity className="h-6 w-6" strokeWidth={2.4} />
            </span>
            <h1 className="mt-4 text-2xl font-extrabold text-[#1e2522] dark:text-white">
              {t('auth', 'logInTitle')}
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {resetSuccess && !error && (
              <div className="flex items-center gap-2 rounded-xl border border-[#99f6e4] bg-[#f0fdfa] px-3.5 py-2.5 text-xs font-bold text-[#0f766e] dark:border-[#2dd4bf]/30 dark:bg-[#0d9488]/20 dark:text-[#5eead4]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{t('auth', 'resetSuccessBanner')}</span>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="login-phone"
                className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                {t('auth', 'phoneNumber')}
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t('auth', 'phonePlaceholder')}
                  autoFocus={!resetSuccess}
                  className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] py-3 pe-4 ps-10 text-start text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-[#167e6a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#167e6a]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  {t('auth', 'password')}
                </label>
                <Link
                  to="/forgot-password"
                  className="text-[11px] font-bold text-[#167e6a] hover:underline dark:text-[#2dd4bf]"
                >
                  {t('auth', 'forgotPassword')}
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoFocus={resetSuccess}
                  className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] py-3 pe-10 ps-10 text-sm text-slate-800 placeholder:tracking-widest placeholder:text-slate-400 transition focus:border-[#167e6a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#167e6a]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? t('common', 'hidePassword') : t('common', 'showPassword')
                  }
                  className="absolute top-1/2 end-3 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#167e6a] py-3.5 text-sm font-bold text-white shadow-[0_12px_24px_-8px_rgba(22,126,106,0.5)] transition hover:bg-[#116857] cursor-pointer"
            >
              <span>{t('auth', 'logInTitle')}</span>
              <ForwardChevron className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs font-medium text-[#64726d] dark:text-slate-400">
            {t('auth', 'noAccount')}{' '}
            <Link
              to="/choose-role"
              className="font-bold text-[#167e6a] hover:underline dark:text-[#2dd4bf]"
            >
              {t('auth', 'createAccountLink')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
