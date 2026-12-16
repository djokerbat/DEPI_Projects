import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, Clock, LogOut, Settings, User } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useSettings } from '@/hooks/useSettings'
import { cn } from '@/utils/cn'

function getUserInitials(name) {
  if (!name) return 'U'
  const cleaned = name
    .replace(/^dr\.?\s*/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (cleaned.length === 0) return 'U'
  if (cleaned.length === 1) return cleaned[0].slice(0, 2).toUpperCase()
  return `${cleaned[0][0]}${cleaned[1][0]}`.toUpperCase()
}

export function UserMenuButton({
  variant = 'default',
  onOpenProfile = null,
  onOpenQueue = null,
  hasActiveBooking = false,
}) {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { t } = useSettings()
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  const displayName = user?.name || t('common', 'user')
  const initials = getUserInitials(displayName)
  const isDarkBar = variant === 'darkNavbar'

  useEffect(() => {
    if (!open) return

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const handleGoSettings = () => {
    setOpen(false)
    navigate('/settings')
  }

  const handleLogout = () => {
    setOpen(false)
    logout()
    navigate('/', { replace: true })
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={cn(
          'inline-flex items-center gap-2.5 rounded-full py-1 pe-2.5 ps-1 transition cursor-pointer',
          isDarkBar
            ? 'text-slate-100 hover:bg-white/10'
            : 'text-slate-700 hover:bg-slate-100/80 dark:text-slate-200 dark:hover:bg-slate-800/80'
        )}
      >
        <span
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold tracking-tight',
            isDarkBar
              ? 'bg-[#0d9488]/25 text-[#2dd4bf]'
              : 'bg-[#e6f7f3] text-[#0f766e] dark:bg-[#0d9488]/25 dark:text-[#2dd4bf]'
          )}
        >
          {initials}
        </span>

        <span className="hidden max-w-[140px] truncate text-sm font-bold sm:inline">
          {displayName}
        </span>

        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 transition-transform',
            isDarkBar ? 'text-slate-400' : 'text-slate-400 dark:text-slate-500',
            open && 'rotate-180'
          )}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute end-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.2)] dark:border-slate-700 dark:bg-[#0f1c24]"
        >
          <div className="border-b border-slate-100 px-3 py-2.5 dark:border-slate-800">
            <p className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
              {displayName}
            </p>
            <p className="mt-0.5 truncate text-[11px] font-medium text-slate-400">
              {user?.phone || ''}
            </p>
          </div>

          <div className="mt-1 space-y-0.5">
            {onOpenProfile && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false)
                  onOpenProfile()
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <User className="h-4 w-4 text-[#0d9488] dark:text-[#2dd4bf]" />
                <span>{t('settings', 'myProfile')}</span>
              </button>
            )}

            {onOpenQueue && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false)
                  onOpenQueue()
                }}
                className="flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-[#0d9488] dark:text-[#2dd4bf]" />
                  <span>{t('settings', 'myQueue')}</span>
                </span>
                {hasActiveBooking && (
                  <span className="h-2 w-2 rounded-full bg-[#14b8a6] ring-4 ring-[#14b8a6]/20" />
                )}
              </button>
            )}

            <button
              type="button"
              role="menuitem"
              onClick={handleGoSettings}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Settings className="h-4 w-4 text-[#0d9488] dark:text-[#2dd4bf]" />
              <span>{t('settings', 'pageTitle')}</span>
            </button>

            <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>{t('settings', 'logout')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
