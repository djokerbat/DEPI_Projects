import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Phone,
  ShieldCheck,
} from 'lucide-react'
import { LanguageToggle } from '@/components/LanguageToggle'
import { ThemeToggle } from '@/components/ThemeToggle'
import { useAuth } from '@/hooks/useAuth'
import { useSettings } from '@/hooks/useSettings'
import { translateErrorMessage } from '@/i18n/translations'

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const { findAccountByPhone, resetPassword } = useAuth()
  const { lang, isRTL, t } = useSettings()

  const BackArrow = isRTL ? ArrowRight : ArrowLeft
  const ForwardChevron = isRTL ? ChevronLeft : ChevronRight

  const [step, setStep] = useState(1)
  const [phone, setPhone] = useState('')
  const [accountName, setAccountName] = useState('')
  const [generatedOtp, setGeneratedOtp] = useState('')
  const [enteredOtp, setEnteredOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')

  const handleVerifyPhone = (e) => {
    e.preventDefault()
    setError('')

    const cleanPhone = phone.trim()
    if (!/^01[0125]\d{8}$/.test(cleanPhone)) {
      setError(t('auth', 'errInvalidPhone'))
      return
    }

    const result = findAccountByPhone(cleanPhone)
    if (result?.error) {
      setError(translateErrorMessage(result.error, lang))
      return
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000))
    setAccountName(result.name || '')
    setGeneratedOtp(otp)
    setEnteredOtp('')
    setStep(2)
  }

  const handleResetPassword = (e) => {
    e.preventDefault()
    setError('')

    if (enteredOtp.trim() !== generatedOtp) {
      setError(t('auth', 'errInvalidOtp'))
      return
    }
    if (newPassword.length < 6) {
      setError(t('auth', 'errNewPassMin'))
      return
    }
    if (newPassword !== confirmPassword) {
      setError(t('auth', 'errPassMismatch'))
      return
    }

    const result = resetPassword({ phone: phone.trim(), newPassword })
    if (result?.error) {
      setError(translateErrorMessage(result.error, lang))
      return
    }

    navigate('/login', {
      replace: true,
      state: {
        resetSuccess: true,
        phone: phone.trim(),
      },
    })
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8f9f6] p-4 transition-colors sm:p-6 dark:bg-[#091217]">
      <div className="w-full max-w-[440px]">
        <div className="mb-4 flex items-center justify-between">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-xl border border-[#dfe5e2] bg-white px-4 py-2 text-xs font-bold text-[#4a5752] shadow-xs transition hover:bg-[#f4f7f5] hover:text-[#1e2522] dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <BackArrow className="h-4 w-4" />
            <span>{t('auth', 'backToLogin')}</span>
          </Link>

          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>

        <div className="rounded-[28px] border border-[#e6ebe8] bg-white p-7 shadow-[0_24px_60px_-20px_rgba(16,68,58,0.14)] sm:p-9 dark:border-slate-800 dark:bg-[#0f1c24] dark:shadow-black/40">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e9f5f1] text-[#15806a] dark:bg-[#0d9488]/20 dark:text-[#2dd4bf]">
              <KeyRound className="h-6 w-6" strokeWidth={2.2} />
            </span>
            <h1 className="mt-4 text-2xl font-extrabold text-[#1e2522] dark:text-white">
              {t('auth', 'resetPasswordTitle')}
            </h1>
            <p className="mt-1.5 text-xs font-medium text-[#64726d] dark:text-slate-400">
              {step === 1
                ? t('auth', 'forgotStep1Desc')
                : `${t('auth', 'forgotStep2DescPrefix')} ${phone}`}
            </p>
          </div>

          {step === 1 ? (
            <form onSubmit={handleVerifyPhone} className="mt-7 space-y-4">
              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="forgot-phone"
                  className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  {t('auth', 'registeredPhone')}
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="forgot-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t('auth', 'phonePlaceholder')}
                    autoFocus
                    className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] py-3 pe-4 ps-10 text-start text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-[#167e6a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#167e6a]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#167e6a] py-3.5 text-sm font-bold text-white shadow-[0_12px_24px_-8px_rgba(22,126,106,0.5)] transition hover:bg-[#116857] cursor-pointer"
              >
                <span>{t('auth', 'sendOtpBtn')}</span>
                <ForwardChevron className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
              <div className="flex items-start gap-2.5 rounded-xl border border-[#99f6e4] bg-[#f0fdfa] px-3.5 py-3 text-xs text-[#0f766e] dark:border-[#2dd4bf]/30 dark:bg-[#0d9488]/15 dark:text-[#5eead4]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-bold">
                    {t('auth', 'accountVerified')}
                    {accountName ? ` (${accountName})` : ''}
                  </p>
                  <p className="mt-0.5">
                    {t('auth', 'yourVerificationCode')}{' '}
                    <strong className="font-mono text-sm tracking-widest text-slate-900 dark:text-white">
                      {generatedOtp}
                    </strong>
                  </p>
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="forgot-otp"
                  className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  {t('auth', 'otpLabel')}
                </label>
                <input
                  id="forgot-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={enteredOtp}
                  onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder={t('auth', 'otpPlaceholder')}
                  autoFocus
                  className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3 text-center font-mono text-base font-bold tracking-[0.35em] text-slate-800 placeholder:tracking-normal placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:text-slate-400 transition focus:border-[#167e6a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#167e6a]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="forgot-new-password"
                  className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  {t('auth', 'newPassword')}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="forgot-new-password"
                    type={showNew ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] py-3 pe-10 ps-10 text-sm text-slate-800 placeholder:tracking-widest placeholder:text-slate-400 transition focus:border-[#167e6a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#167e6a]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((prev) => !prev)}
                    aria-label={
                      showNew ? t('common', 'hidePassword') : t('common', 'showPassword')
                    }
                    className="absolute top-1/2 end-3 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="forgot-confirm-password"
                  className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  {t('auth', 'confirmNewPassword')}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="forgot-confirm-password"
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] py-3 pe-10 ps-10 text-sm text-slate-800 placeholder:tracking-widest placeholder:text-slate-400 transition focus:border-[#167e6a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#167e6a]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={
                      showConfirm ? t('common', 'hidePassword') : t('common', 'showPassword')
                    }
                    className="absolute top-1/2 end-3 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#167e6a] py-3.5 text-sm font-bold text-white shadow-[0_12px_24px_-8px_rgba(22,126,106,0.5)] transition hover:bg-[#116857] cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{t('auth', 'saveNewPasswordBtn')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep(1)
                  setError('')
                }}
                className="w-full text-center text-xs font-semibold text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
              >
                {t('auth', 'useDifferentPhone')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
