import { useState } from 'react'
import { AlertTriangle, Eye, EyeOff, Lock, Trash2, X } from 'lucide-react'
import { useSettings } from '@/hooks/useSettings'
import { translateErrorMessage } from '@/i18n/translations'

export function DeleteAccountModal({ isOpen, onClose, onConfirmDelete }) {
  const { lang, t } = useSettings()
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    if (!password.trim()) {
      setError(t('settings', 'errDeletePassword'))
      return
    }

    const result = onConfirmDelete(password)
    if (result?.error) {
      setError(translateErrorMessage(result.error, lang))
      return
    }

    setPassword('')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-3xl border border-rose-200 bg-white p-6 shadow-2xl dark:border-rose-500/30 dark:bg-[#0f1c24]">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                {t('settings', 'deleteModalTitle')}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setPassword('')
              setError('')
              onClose()
            }}
            aria-label={t('common', 'close')}
            className="rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 rounded-xl border border-rose-200/80 bg-rose-50/70 px-4 py-3 text-xs leading-5 font-semibold text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300">
          {t('settings', 'deleteModalWarning')}
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="delete-confirm-password"
              className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              {t('settings', 'deletePasswordPrompt')}
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="delete-confirm-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoFocus
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pe-10 ps-10 text-sm text-slate-800 placeholder:tracking-widest placeholder:text-slate-400 focus:border-rose-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-rose-400 dark:focus:bg-slate-900"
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

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 py-3 text-xs font-bold text-white shadow-md shadow-rose-600/25 transition hover:bg-rose-700 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>{t('settings', 'confirmDelete')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPassword('')
                setError('')
                onClose()
              }}
              className="rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              {t('settings', 'cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
