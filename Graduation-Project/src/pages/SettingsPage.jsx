import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Bell,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  Eye,
  EyeOff,
  Globe,
  Lock,
  LogOut,
  MapPin,
  Moon,
  Phone,
  Shield,
  Sliders,
  Stethoscope,
  Sun,
  Trash2,
  User,
  Volume2,
} from 'lucide-react'
import { DeleteAccountModal } from '@/components/settings/DeleteAccountModal'
import { MEDICAL_SPECIALTIES, RESIDENTIAL_AREAS } from '@/data/mockData'
import { useAuth } from '@/hooks/useAuth'
import { useSettings } from '@/hooks/useSettings'
import { getCityLabel, translateErrorMessage } from '@/i18n/translations'
import { cn } from '@/utils/cn'

const SLOT_DURATIONS = [10, 15, 20, 30]

function SettingsSectionCard({
  icon: Icon,
  iconClassName,
  title,
  subtitle,
  isOpen,
  onToggle,
  danger = false,
  children,
}) {
  return (
    <section
      className={cn(
        'overflow-hidden rounded-3xl shadow-xs transition-colors',
        danger
          ? 'border-2 border-rose-200 bg-rose-50/40 dark:border-rose-500/35 dark:bg-rose-950/20'
          : 'border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-[#0f1c24]'
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className={cn(
          'flex w-full items-center justify-between gap-4 p-5 text-start transition sm:p-6 cursor-pointer',
          danger
            ? 'hover:bg-rose-50/70 dark:hover:bg-rose-950/35'
            : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
        )}
      >
        <div className="flex items-center gap-3.5">
          <span
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
              iconClassName
            )}
          >
            <Icon className="h-5 w-5" />
          </span>
          <div>
            <h2
              className={cn(
                'text-base font-extrabold',
                danger ? 'text-rose-700 dark:text-rose-400' : 'text-slate-900 dark:text-white'
              )}
            >
              {title}
            </h2>
            <p
              className={cn(
                'mt-0.5 text-xs font-medium',
                danger
                  ? 'text-rose-700/80 dark:text-rose-300/80'
                  : 'text-slate-500 dark:text-slate-400'
              )}
            >
              {subtitle}
            </p>
          </div>
        </div>

        <ChevronDown
          className={cn(
            'h-5 w-5 shrink-0 transition-transform duration-200',
            danger ? 'text-rose-500 dark:text-rose-400' : 'text-slate-400 dark:text-slate-500',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {isOpen && (
        <div
          className={cn(
            'border-t px-5 pt-5 pb-6 sm:px-7 sm:pb-7',
            danger
              ? 'border-rose-200/80 dark:border-rose-500/25'
              : 'border-slate-100 dark:border-slate-800'
          )}
        >
          {children}
        </div>
      )}
    </section>
  )
}

export function SettingsPage() {
  const navigate = useNavigate()
  const { user, updateProfile, changePassword, deleteAccount, logout } = useAuth()
  const {
    isDark,
    toggleTheme,
    lang,
    isRTL,
    setLang,
    t,
    notificationPrefs,
    updateNotificationPrefs,
    playAlertChime,
  } = useSettings()

  const isPatient = user?.role === 'patient'
  const dashboardPath = isPatient ? '/patient' : '/assistant'

  const [openSections, setOpenSections] = useState({})
  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const [fullName, setFullName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [area, setArea] = useState(user?.area || RESIDENTIAL_AREAS[0])
  const [specialty, setSpecialty] = useState(user?.specialty || MEDICAL_SPECIALTIES[0])

  const [clinicAddress, setClinicAddress] = useState(user?.clinicAddress || '')
  const [workFrom, setWorkFrom] = useState(user?.workFrom || '16:00')
  const [workTo, setWorkTo] = useState(user?.workTo || '21:00')
  const [fee, setFee] = useState(String(user?.fee || 250))
  const [slotDuration, setSlotDuration] = useState(Number(user?.slotDuration) || 15)
  const [onlineBookingEnabled, setOnlineBookingEnabled] = useState(
    user?.onlineBookingEnabled !== false
  )

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [showPass, setShowPass] = useState({ current: false, next: false, confirm: false })

  const [toast, setToast] = useState('')
  const [profileError, setProfileError] = useState('')
  const [clinicError, setClinicError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)

  const showToast = (message) => {
    setToast(message)
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? '' : prev))
    }, 3500)
  }

  const handleSavePatientProfile = (e) => {
    e.preventDefault()
    setProfileError('')

    if (fullName.trim().length < 3) {
      setProfileError(t('settings', 'errFullName'))
      return
    }
    if (!/^01[0125]\d{8}$/.test(phone.trim())) {
      setProfileError(t('settings', 'errPhone'))
      return
    }

    const result = updateProfile({
      name: fullName.trim(),
      phone: phone.trim(),
      area,
    })

    if (result?.error) {
      setProfileError(translateErrorMessage(result.error, lang))
      return
    }

    showToast(t('settings', 'savedSuccess'))
  }

  const handleSaveDoctorProfile = (e) => {
    e.preventDefault()
    setProfileError('')

    if (fullName.trim().length < 3) {
      setProfileError(t('settings', 'errFullName'))
      return
    }
    if (!/^01[0125]\d{8}$/.test(phone.trim())) {
      setProfileError(t('settings', 'errPhone'))
      return
    }

    const formattedName = fullName.trim().startsWith('Dr.')
      ? fullName.trim()
      : `Dr. ${fullName.trim()}`

    const result = updateProfile({
      name: formattedName,
      phone: phone.trim(),
      area,
      specialty,
    })

    if (result?.error) {
      setProfileError(translateErrorMessage(result.error, lang))
      return
    }

    setFullName(formattedName)
    showToast(t('settings', 'savedSuccess'))
  }

  const handleSaveClinicSchedule = (e) => {
    e.preventDefault()
    setClinicError('')

    if (clinicAddress.trim().length < 5) {
      setClinicError(t('settings', 'errAddress'))
      return
    }
    if (!workFrom || !workTo || workTo <= workFrom) {
      setClinicError(t('settings', 'errHours'))
      return
    }
    const parsedFee = Number(fee)
    if (Number.isNaN(parsedFee) || parsedFee < 50) {
      setClinicError(t('settings', 'errFee'))
      return
    }

    const result = updateProfile({
      clinicAddress: clinicAddress.trim(),
      workFrom,
      workTo,
      fee: parsedFee,
      slotDuration,
      onlineBookingEnabled,
    })

    if (result?.error) {
      setClinicError(translateErrorMessage(result.error, lang))
      return
    }

    showToast(t('settings', 'savedSuccess'))
  }

  const handleToggleOnlineBooking = () => {
    const nextValue = !onlineBookingEnabled
    setOnlineBookingEnabled(nextValue)
    updateProfile({ onlineBookingEnabled: nextValue })
    showToast(
      nextValue ? t('settings', 'onlineBookingOpen') : t('settings', 'onlineBookingClosed')
    )
  }

  const handleChangePassword = (e) => {
    e.preventDefault()
    setPasswordError('')

    const result = changePassword({
      currentPassword,
      newPassword,
      confirmNewPassword,
    })

    if (result?.error) {
      setPasswordError(translateErrorMessage(result.error, lang))
      return
    }

    setCurrentPassword('')
    setNewPassword('')
    setConfirmNewPassword('')
    showToast(t('settings', 'passwordUpdated'))
  }

  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
  }

  const handleConfirmDeleteAccount = (verifiedPassword) => {
    const result = deleteAccount(verifiedPassword)
    if (result?.error) {
      return result
    }
    setDeleteModalOpen(false)
    navigate('/', { replace: true })
    return { success: true }
  }

  const BackArrow = isRTL ? ArrowRight : ArrowLeft

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 transition-colors dark:bg-[#091217] dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-[#0c171d]/95">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0d9488] text-white shadow-sm">
              <Activity className="h-5 w-5" strokeWidth={2.4} />
            </span>
            <div>
              <h1 className="text-base font-extrabold leading-none text-slate-900 sm:text-lg dark:text-white">
                {t('settings', 'pageTitle')}
              </h1>
              <p className="mt-1 hidden text-[11px] font-medium text-slate-500 sm:block dark:text-slate-400">
                {t('settings', 'pageSubtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate(dashboardPath)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            <BackArrow className="h-4 w-4" />
            <span>{t('settings', 'backToDashboard')}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-4 px-4 py-7 sm:px-6 sm:py-9">
        {toast && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-[#99f6e4] bg-[#f0fdfa] px-4 py-3 text-xs font-bold text-[#0f766e] shadow-sm dark:border-[#2dd4bf]/30 dark:bg-[#0d9488]/20 dark:text-[#5eead4]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0d9488] dark:text-[#2dd4bf]" />
            <span>{toast}</span>
          </div>
        )}

        <SettingsSectionCard
          icon={Sliders}
          iconClassName="bg-[#f0fdfa] text-[#0d9488] dark:bg-[#0d9488]/20 dark:text-[#2dd4bf]"
          title={t('settings', 'appearanceTitle')}
          subtitle={t('settings', 'appearanceSubtitle')}
          isOpen={Boolean(openSections.appearance)}
          onToggle={() => toggleSection('appearance')}
        >
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-amber-300">
                  {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {t('settings', 'themeLabel')}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t('settings', 'themeDesc')}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isDark}
                onClick={toggleTheme}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900 cursor-pointer"
              >
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition',
                    !isDark
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  )}
                >
                  <Sun className="h-3.5 w-3.5 text-amber-500" />
                  {t('settings', 'lightMode')}
                </span>
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition',
                    isDark
                      ? 'bg-[#0d9488] text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  )}
                >
                  <Moon className="h-3.5 w-3.5" />
                  {t('settings', 'darkMode')}
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-[#2dd4bf]">
                  <Globe className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {t('settings', 'languageLabel')}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t('settings', 'languageDesc')}
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={cn(
                    'rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer',
                    lang === 'en'
                      ? 'bg-[#0d9488] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  )}
                >
                  {t('settings', 'english')}
                </button>
                <button
                  type="button"
                  onClick={() => setLang('ar')}
                  className={cn(
                    'rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer',
                    lang === 'ar'
                      ? 'bg-[#0d9488] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  )}
                >
                  {t('settings', 'arabic')}
                </button>
              </div>
            </div>
          </div>
        </SettingsSectionCard>

        {isPatient ? (
          <>
            <SettingsSectionCard
              icon={User}
              iconClassName="bg-[#f0fdfa] text-[#0d9488] dark:bg-[#0d9488]/20 dark:text-[#2dd4bf]"
              title={t('settings', 'patientProfileTitle')}
              subtitle={t('settings', 'patientProfileSubtitle')}
              isOpen={Boolean(openSections.profile)}
              onToggle={() => toggleSection('profile')}
            >
              <form onSubmit={handleSavePatientProfile} className="space-y-4">
                {profileError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                    {profileError}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="settings-name"
                      className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                    >
                      {t('settings', 'fullName')}
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="settings-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-4 ps-10 text-sm text-slate-800 focus:border-[#0d9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="settings-phone"
                      className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                    >
                      {t('settings', 'phoneNumber')}
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="settings-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-4 ps-10 text-sm text-slate-800 focus:border-[#0d9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="settings-area"
                    className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                  >
                    {t('settings', 'cityArea')}
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#0d9488] dark:text-[#2dd4bf]" />
                    <select
                      id="settings-area"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-10 ps-10 text-sm font-medium text-slate-800 focus:border-[#0d9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900 cursor-pointer"
                    >
                      {RESIDENTIAL_AREAS.map((city) => (
                        <option key={city} value={city}>
                          {getCityLabel(city, lang)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute top-1/2 end-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    className="rounded-xl bg-[#0d9488] px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-teal-600/20 transition hover:bg-[#0f766e] cursor-pointer"
                  >
                    {t('settings', 'saveProfile')}
                  </button>
                </div>
              </form>
            </SettingsSectionCard>

            <SettingsSectionCard
              icon={Bell}
              iconClassName="bg-amber-50 text-amber-500 dark:bg-amber-500/15 dark:text-amber-400"
              title={t('settings', 'notificationsTitle')}
              subtitle={t('settings', 'notificationsSubtitle')}
              isOpen={Boolean(openSections.notifications)}
              onToggle={() => toggleSection('notifications')}
            >
              <div className="space-y-5">
                <div>
                  <p className="mb-3 text-xs font-bold text-slate-700 dark:text-slate-300">
                    {t('settings', 'alertWhenLabel')}
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {[
                      {
                        value: 1,
                        title: t('settings', 'oneAhead'),
                        desc: t('settings', 'oneAheadDesc'),
                      },
                      {
                        value: 2,
                        title: t('settings', 'twoAhead'),
                        desc: t('settings', 'twoAheadDesc'),
                      },
                    ].map((opt) => {
                      const active = notificationPrefs.alertThreshold === opt.value
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            updateNotificationPrefs({ alertThreshold: opt.value })
                            showToast(t('settings', 'savedSuccess'))
                          }}
                          className={cn(
                            'rounded-2xl border p-4 text-start transition cursor-pointer',
                            active
                              ? 'border-[1.5px] border-[#0d9488] bg-[#f0fdfa] dark:border-[#2dd4bf] dark:bg-[#0d9488]/15'
                              : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:border-slate-600'
                          )}
                        >
                          <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {opt.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {opt.desc}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-[#2dd4bf]">
                      <Volume2 className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {t('settings', 'alertSoundLabel')}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {t('settings', 'alertSoundDesc')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={playAlertChime}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      {t('settings', 'testSound')}
                    </button>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={notificationPrefs.alertSoundEnabled}
                      onClick={() => {
                        const next = !notificationPrefs.alertSoundEnabled
                        updateNotificationPrefs({ alertSoundEnabled: next })
                        if (next) playAlertChime()
                        showToast(t('settings', 'savedSuccess'))
                      }}
                      className={cn(
                        'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors cursor-pointer',
                        notificationPrefs.alertSoundEnabled
                          ? 'bg-[#0d9488]'
                          : 'bg-slate-300 dark:bg-slate-700'
                      )}
                    >
                      <span
                        className={cn(
                          'h-5 w-5 rounded-full bg-white shadow-sm transition-transform',
                          notificationPrefs.alertSoundEnabled
                            ? isRTL
                              ? '-translate-x-5'
                              : 'translate-x-5'
                            : 'translate-x-0'
                        )}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </SettingsSectionCard>
          </>
        ) : (
          <>
            <SettingsSectionCard
              icon={User}
              iconClassName="bg-[#f0fdfa] text-[#0d9488] dark:bg-[#0d9488]/20 dark:text-[#2dd4bf]"
              title={t('settings', 'doctorProfileTitle')}
              subtitle={t('settings', 'doctorProfileSubtitle')}
              isOpen={Boolean(openSections.doctorProfile)}
              onToggle={() => toggleSection('doctorProfile')}
            >
              <form onSubmit={handleSaveDoctorProfile} className="space-y-4">
                {profileError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                    {profileError}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="doc-settings-name"
                      className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                    >
                      {t('settings', 'fullName')}
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="doc-settings-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-4 ps-10 text-sm text-slate-800 focus:border-[#0d9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="doc-settings-phone"
                      className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                    >
                      {t('settings', 'phoneNumber')}
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="doc-settings-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-4 ps-10 text-sm text-slate-800 focus:border-[#0d9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="doc-settings-specialty"
                      className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                    >
                      {t('settings', 'specialty')}
                    </label>
                    <div className="relative">
                      <Stethoscope className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#0d9488] dark:text-[#2dd4bf]" />
                      <select
                        id="doc-settings-specialty"
                        value={specialty}
                        onChange={(e) => setSpecialty(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-10 ps-10 text-sm font-medium text-slate-800 focus:border-[#0d9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900 cursor-pointer"
                      >
                        {MEDICAL_SPECIALTIES.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute top-1/2 end-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="doc-settings-area"
                      className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                    >
                      {t('settings', 'cityArea')}
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#0d9488] dark:text-[#2dd4bf]" />
                      <select
                        id="doc-settings-area"
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-10 ps-10 text-sm font-medium text-slate-800 focus:border-[#0d9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900 cursor-pointer"
                      >
                        {RESIDENTIAL_AREAS.map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute top-1/2 end-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    </div>
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    className="rounded-xl bg-[#0d9488] px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-teal-600/20 transition hover:bg-[#0f766e] cursor-pointer"
                  >
                    {t('settings', 'saveProfile')}
                  </button>
                </div>
              </form>
            </SettingsSectionCard>

            <SettingsSectionCard
              icon={Clock}
              iconClassName="bg-[#f0fdfa] text-[#0d9488] dark:bg-[#0d9488]/20 dark:text-[#2dd4bf]"
              title={t('settings', 'clinicScheduleTitle')}
              subtitle={t('settings', 'clinicScheduleSubtitle')}
              isOpen={Boolean(openSections.schedule)}
              onToggle={() => toggleSection('schedule')}
            >
              <form onSubmit={handleSaveClinicSchedule} className="space-y-4">
                {clinicError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                    {clinicError}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="clinic-address"
                    className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                  >
                    {t('settings', 'clinicAddress')}
                  </label>
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="clinic-address"
                      type="text"
                      value={clinicAddress}
                      onChange={(e) => setClinicAddress(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-4 ps-10 text-sm text-slate-800 focus:border-[#0d9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="clinic-start"
                      className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                    >
                      {t('settings', 'startTime')}
                    </label>
                    <input
                      id="clinic-start"
                      type="time"
                      value={workFrom}
                      onChange={(e) => setWorkFrom(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-[#0d9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="clinic-end"
                      className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                    >
                      {t('settings', 'endTime')}
                    </label>
                    <input
                      id="clinic-end"
                      type="time"
                      value={workTo}
                      onChange={(e) => setWorkTo(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-[#0d9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="clinic-fee"
                      className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                    >
                      {t('settings', 'consultationFee')}
                    </label>
                    <div className="relative">
                      <Banknote className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#0d9488] dark:text-[#2dd4bf]" />
                      <input
                        id="clinic-fee"
                        type="number"
                        min="50"
                        max="5000"
                        step="10"
                        value={fee}
                        onChange={(e) => setFee(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-4 ps-10 text-sm font-medium text-slate-800 focus:border-[#0d9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <span className="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-300">
                    {t('settings', 'slotDuration')}
                  </span>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {SLOT_DURATIONS.map((mins) => {
                      const active = slotDuration === mins
                      return (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => setSlotDuration(mins)}
                          className={cn(
                            'rounded-xl border py-2.5 text-xs font-bold transition cursor-pointer',
                            active
                              ? 'border-[#0d9488] bg-[#0d9488] text-white shadow-xs'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#5eead4] dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-[#2dd4bf]/50'
                          )}
                        >
                          {mins} {t('settings', 'minutes')}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    className="rounded-xl bg-[#0d9488] px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-teal-600/20 transition hover:bg-[#0f766e] cursor-pointer"
                  >
                    {t('settings', 'saveSchedule')}
                  </button>
                </div>
              </form>
            </SettingsSectionCard>

            <SettingsSectionCard
              icon={Activity}
              iconClassName="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
              title={t('settings', 'availabilityTitle')}
              subtitle={t('settings', 'availabilitySubtitle')}
              isOpen={Boolean(openSections.availability)}
              onToggle={() => toggleSection('availability')}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {t('settings', 'onlineBookingLabel')}
                  </p>
                  <p
                    className={cn(
                      'mt-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold',
                      onlineBookingEnabled
                        ? 'bg-[#f0fdfa] text-[#0f766e] dark:bg-[#0d9488]/20 dark:text-[#5eead4]'
                        : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                    )}
                  >
                    <span
                      className={cn(
                        'h-2 w-2 rounded-full',
                        onlineBookingEnabled ? 'bg-[#0d9488]' : 'bg-amber-500'
                      )}
                    />
                    {onlineBookingEnabled
                      ? t('settings', 'onlineBookingOpen')
                      : t('settings', 'onlineBookingClosed')}
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={onlineBookingEnabled}
                  aria-label={t('settings', 'onlineBookingLabel')}
                  onClick={handleToggleOnlineBooking}
                  className={cn(
                    'relative inline-flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-colors cursor-pointer',
                    onlineBookingEnabled ? 'bg-[#0d9488]' : 'bg-slate-300 dark:bg-slate-700'
                  )}
                >
                  <span
                    className={cn(
                      'h-6 w-6 rounded-full bg-white shadow-sm transition-transform',
                      onlineBookingEnabled
                        ? isRTL
                          ? '-translate-x-6'
                          : 'translate-x-6'
                        : 'translate-x-0'
                    )}
                  />
                </button>
              </div>
            </SettingsSectionCard>
          </>
        )}

        <SettingsSectionCard
          icon={Shield}
          iconClassName="bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400"
          title={t('settings', 'securityTitle')}
          subtitle={t('settings', 'securitySubtitle')}
          isOpen={Boolean(openSections.security)}
          onToggle={() => toggleSection('security')}
        >
          <form onSubmit={handleChangePassword} className="space-y-4">
            {passwordError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                {passwordError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  id: 'current-password',
                  key: 'current',
                  label: t('settings', 'currentPassword'),
                  value: currentPassword,
                  setter: setCurrentPassword,
                },
                {
                  id: 'new-password',
                  key: 'next',
                  label: t('settings', 'newPassword'),
                  value: newPassword,
                  setter: setNewPassword,
                },
                {
                  id: 'confirm-password',
                  key: 'confirm',
                  label: t('settings', 'confirmNewPassword'),
                  value: confirmNewPassword,
                  setter: setConfirmNewPassword,
                },
              ].map((field) => (
                <div key={field.id}>
                  <label
                    htmlFor={field.id}
                    className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                  >
                    {field.label}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id={field.id}
                      type={showPass[field.key] ? 'text' : 'password'}
                      value={field.value}
                      onChange={(e) => field.setter(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-10 ps-10 text-sm text-slate-800 placeholder:tracking-widest placeholder:text-slate-400 focus:border-[#0d9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowPass((prev) => ({ ...prev, [field.key]: !prev[field.key] }))
                      }
                      aria-label={
                        showPass[field.key]
                          ? t('common', 'hidePassword')
                          : t('common', 'showPassword')
                      }
                      className="absolute top-1/2 end-3 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showPass[field.key] ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-1">
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-[#0d9488] dark:hover:bg-[#0f766e] cursor-pointer"
              >
                {t('settings', 'updatePassword')}
              </button>
            </div>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5 dark:border-slate-800">
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {t('settings', 'sessionTitle')}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('settings', 'sessionDesc')}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>{t('settings', 'logout')}</span>
            </button>
          </div>
        </SettingsSectionCard>

        <SettingsSectionCard
          icon={AlertTriangle}
          iconClassName="bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400"
          title={t('settings', 'dangerZoneTitle')}
          subtitle={t('settings', 'dangerZoneSubtitle')}
          isOpen={Boolean(openSections.danger)}
          onToggle={() => toggleSection('danger')}
          danger
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-xl text-xs leading-5 font-medium text-rose-700/90 dark:text-rose-300/90">
              {t('settings', 'deleteModalWarning')}
            </p>
            <button
              type="button"
              onClick={() => setDeleteModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-rose-600/25 transition hover:bg-rose-700 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>{t('settings', 'deleteAccountBtn')}</span>
            </button>
          </div>
        </SettingsSectionCard>
      </main>

      <DeleteAccountModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirmDelete={handleConfirmDeleteAccount}
      />
    </div>
  )
}
