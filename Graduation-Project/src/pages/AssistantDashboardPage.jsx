import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Bell,
  Calendar,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  PlayCircle,
  PlusCircle,
  PowerOff,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  X,
} from 'lucide-react'
import { WalkInModal } from '@/components/doctor/WalkInModal'
import { UserMenuButton } from '@/components/UserMenuButton'
import { useAuth } from '@/hooks/useAuth'
import { useSettings } from '@/hooks/useSettings'
import {
  formatSlotDisplay,
  formatVisitNote,
  getCityLabel,
} from '@/i18n/translations'
import { cn } from '@/utils/cn'
import {
  addWalkInPatient,
  admitNextPatient,
  closeDoctorDailyShift,
  computeNextSlot,
  format24To12,
  formatDateKeyLabel,
  getDateKeyByOffset,
  getDoctorQueue,
  getDoctorQueueForDate,
  getDoctorShiftState,
  getTodayKey,
  QUEUES_STORAGE_KEY,
  SHIFTS_STORAGE_KEY,
  startDoctorShiftForDate,
} from '@/utils/queueStore'

function interpolate(template, params) {
  return Object.entries(params).reduce(
    (str, [key, value]) => str.replaceAll(`{${key}}`, String(value ?? '')),
    template
  )
}

export function AssistantDashboardPage() {
  const { user } = useAuth()
  const { lang, isRTL, t } = useSettings()
  const ForwardArrow = isRTL ? ArrowLeft : ArrowRight

  const doctorId = user?.doctorId || user?.id || 'doc-1'
  const todayKey = useMemo(() => getTodayKey(), [])
  const tomorrowKey = useMemo(() => getDateKeyByOffset(1), [])
  const quickDayTabs = useMemo(
    () =>
      [0, 1, 2].map((offset) => {
        const key = getDateKeyByOffset(offset)
        return { key, label: formatDateKeyLabel(key, lang), offset }
      }),
    [lang]
  )

  const [selectedDayKey, setSelectedDayKey] = useState(todayKey)
  const [syncVersion, setSyncVersion] = useState(0)
  const [walkInOpen, setWalkInOpen] = useState(false)
  const [closeShiftConfirmOpen, setCloseShiftConfirmOpen] = useState(false)
  const [toast, setToast] = useState('')

  const triggerSync = useCallback(() => {
    setSyncVersion((v) => v + 1)
  }, [])

  useEffect(() => {
    const handleStorage = (event) => {
      if (!event.key || event.key === QUEUES_STORAGE_KEY || event.key === SHIFTS_STORAGE_KEY) {
        triggerSync()
      }
    }
    window.addEventListener('storage', handleStorage)

    const channel =
      typeof BroadcastChannel !== 'undefined'
        ? new BroadcastChannel('mediqueue_realtime_sync')
        : null
    const handleBroadcast = () => triggerSync()
    channel?.addEventListener('message', handleBroadcast)

    return () => {
      window.removeEventListener('storage', handleStorage)
      channel?.removeEventListener('message', handleBroadcast)
      channel?.close()
    }
  }, [triggerSync])

  const allDoctorEntries = useMemo(() => {
    void syncVersion
    return getDoctorQueue(doctorId)
  }, [doctorId, syncVersion])

  const dayQueue = useMemo(() => {
    void syncVersion
    return getDoctorQueueForDate(doctorId, selectedDayKey)
  }, [doctorId, selectedDayKey, syncVersion])

  const shiftState = useMemo(() => {
    void syncVersion
    return getDoctorShiftState(doctorId, selectedDayKey)
  }, [doctorId, selectedDayKey, syncVersion])

  const tomorrowCount = useMemo(
    () => allDoctorEntries.filter((item) => (item.dayKey || todayKey) === tomorrowKey).length,
    [allDoctorEntries, todayKey, tomorrowKey]
  )

  const isShiftOpen = shiftState.status === 'open'
  const isShiftScheduled = shiftState.status === 'scheduled'
  const isShiftClosed = shiftState.status === 'closed'
  const selectedDayLabel = formatDateKeyLabel(selectedDayKey, lang)

  const doctorName = user?.doctorName || user?.name || t('common', 'clinicDoctor')
  const specialty = user?.specialty || 'باطنة'
  const localizedCity = getCityLabel(user?.area || 'Tanta', lang)
  const clinicLocation = user?.clinicAddress
    ? `${localizedCity} - ${user.clinicAddress}`
    : `${localizedCity} - ${lang === 'ar' ? 'العيادة' : 'Clinic'}`

  const currentPatient = useMemo(
    () => dayQueue.find((item) => item.status === 'in_progress') || null,
    [dayQueue]
  )

  const waitingPatients = useMemo(
    () => dayQueue.filter((item) => item.status === 'waiting'),
    [dayQueue]
  )

  const nextPatient = waitingPatients[0] || null

  const slotDuration = Number(user?.slotDuration) || 15
  const lastEntry = dayQueue[dayQueue.length - 1]
  const nextWalkInTicket = (lastEntry?.ticketNumber || 0) + 1
  const nextWalkInSlot = lastEntry
    ? computeNextSlot(lastEntry.slot, slotDuration)
    : format24To12(user?.workFrom || '16:00')

  const triggerToast = (message) => {
    setToast(message)
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? '' : prev))
    }, 3800)
  }

  const handleAdmitNext = () => {
    if (!isShiftOpen || (!nextPatient && !currentPatient)) return
    const { completedPatient, admittedPatient, followingPatient } = admitNextPatient(
      doctorId,
      selectedDayKey
    )
    triggerSync()

    if (admittedPatient) {
      triggerToast(
        followingPatient
          ? interpolate(t('doctor', 'toastAdmittedWithAlert'), {
              name: admittedPatient.patientName,
              ticket: admittedPatient.ticketNumber,
              nextName: followingPatient.patientName,
              nextTicket: followingPatient.ticketNumber,
            })
          : interpolate(t('doctor', 'toastAdmittedOnly'), {
              name: admittedPatient.patientName,
              ticket: admittedPatient.ticketNumber,
            })
      )
    } else if (completedPatient) {
      triggerToast(
        interpolate(t('doctor', 'toastCompleted'), {
          name: completedPatient.patientName,
          ticket: completedPatient.ticketNumber,
        })
      )
    }
  }

  const handleAddWalkIn = ({ patientName, phone, notes }) => {
    const { newItem } = addWalkInPatient(doctorId, {
      patientName,
      phone,
      notes,
      dayKey: selectedDayKey,
      defaultStartTime: user?.workFrom,
      slotDuration,
    })
    triggerSync()
    setWalkInOpen(false)
    triggerToast(
      interpolate(t('doctor', 'toastWalkInAdded'), {
        day: selectedDayLabel,
        name: patientName,
        ticket: newItem.ticketNumber,
      })
    )
  }

  const handleConfirmCloseShift = () => {
    closeDoctorDailyShift(doctorId, selectedDayKey, user?.fee || 250)
    triggerSync()
    setCloseShiftConfirmOpen(false)
    triggerToast(
      interpolate(t('doctor', 'toastShiftClosed'), {
        day: selectedDayLabel,
      })
    )
  }

  const handleStartShift = (targetDayKey = selectedDayKey) => {
    startDoctorShiftForDate(doctorId, targetDayKey)
    setSelectedDayKey(targetDayKey)
    triggerSync()
    triggerToast(
      interpolate(t('doctor', 'toastShiftStarted'), {
        day: formatDateKeyLabel(targetDayKey, lang),
      })
    )
  }

  return (
    <div className="min-h-screen bg-[#f1f5f9] text-slate-900 transition-colors dark:bg-[#091217] dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0b1322] text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0d9488] text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" strokeWidth={2.3} />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold leading-none tracking-tight sm:text-lg">
                  <span className="text-white">Medi</span>
                  <span className="text-[#2dd4bf]">Queue</span>
                </span>
                <span className="hidden rounded-md border border-[#2dd4bf]/25 bg-[#0d9488]/20 px-2 py-0.5 text-[10px] font-bold text-[#2dd4bf] sm:inline-block">
                  {t('doctor', 'clinicDashboardBadge')}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] font-medium text-slate-400">
                {doctorName} • {specialty}
              </p>
            </div>
          </div>

          <UserMenuButton variant="darkNavbar" />
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-7 sm:px-6 sm:py-9">
        {toast && (
          <div className="flex items-center gap-2.5 rounded-2xl border border-[#99f6e4] bg-[#f0fdfa] px-4 py-3 text-xs font-bold text-[#0f766e] shadow-sm dark:border-[#2dd4bf]/30 dark:bg-[#0d9488]/20 dark:text-[#5eead4]">
            <Bell className="h-4 w-4 shrink-0 text-[#0d9488] dark:text-[#2dd4bf]" />
            <span>{toast}</span>
          </div>
        )}

        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-[#0f1c24]">
          <div className="flex flex-wrap items-center gap-2">
            {quickDayTabs.map((tab) => {
              const isSelected = selectedDayKey === tab.key
              const tabCount = allDoctorEntries.filter(
                (item) => (item.dayKey || todayKey) === tab.key
              ).length
              const tabShift = getDoctorShiftState(doctorId, tab.key)

              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setSelectedDayKey(tab.key)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer',
                    isSelected
                      ? 'bg-[#0d9488] text-white shadow-sm'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:bg-slate-800'
                  )}
                >
                  <span
                    className={cn(
                      'h-2 w-2 rounded-full',
                      tabShift.status === 'open'
                        ? isSelected
                          ? 'bg-emerald-200'
                          : 'bg-emerald-500'
                        : tabShift.status === 'closed'
                          ? 'bg-amber-400'
                          : isSelected
                            ? 'bg-sky-200'
                            : 'bg-sky-400'
                    )}
                  />
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      'rounded-md px-1.5 py-0.5 text-[10px] font-extrabold',
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    )}
                  >
                    {tabCount}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#0d9488] dark:text-[#2dd4bf]" />
            <input
              type="date"
              aria-label={t('doctor', 'selectShiftDateAria')}
              value={selectedDayKey}
              onChange={(e) => {
                if (e.target.value) setSelectedDayKey(e.target.value)
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 focus:border-[#0d9488] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            />
          </div>
        </section>

        <section className="overflow-hidden rounded-[28px] border border-white/5 bg-gradient-to-br from-[#0b1322] via-[#0b1d28] to-[#082d2d] p-6 text-white shadow-[0_24px_60px_-18px_rgba(11,19,34,0.55)] sm:p-8 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#2dd4bf]">
                <Stethoscope className="h-6 w-6" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[11px] font-bold text-[#2dd4bf]">
                    {t('doctor', 'shiftDateLabel')} {selectedDayLabel} ({selectedDayKey})
                  </p>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold',
                      isShiftClosed
                        ? 'border border-amber-400/30 bg-amber-500/20 text-amber-300'
                        : isShiftScheduled
                          ? 'border border-sky-400/30 bg-sky-500/20 text-sky-300'
                          : 'border border-emerald-400/30 bg-emerald-500/20 text-emerald-300'
                    )}
                  >
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        isShiftClosed
                          ? 'bg-amber-400'
                          : isShiftScheduled
                            ? 'bg-sky-400'
                            : 'animate-pulse bg-emerald-400'
                      )}
                    />
                    {isShiftClosed
                      ? t('doctor', 'statusClosed')
                      : isShiftScheduled
                        ? t('doctor', 'statusUpcoming')
                        : t('doctor', 'statusActive')}
                  </span>
                </div>

                <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                  {doctorName}
                </h1>
                <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#2dd4bf]" />
                    {clinicLocation}
                  </span>
                  {user?.workFrom && user?.workTo && (
                    <span className="inline-flex items-center gap-1 text-slate-300">
                      • <Clock className="h-3 w-3 text-[#2dd4bf]" />
                      {formatSlotDisplay(format24To12(user.workFrom), lang)} –{' '}
                      {formatSlotDisplay(format24To12(user.workTo), lang)}
                    </span>
                  )}
                  {user?.fee && (
                    <span className="inline-flex items-center gap-1 font-bold text-[#2dd4bf]">
                      • {t('doctor', 'feePrefix')} {user.fee} {t('common', 'egp')}
                    </span>
                  )}
                </p>
              </div>
            </div>

            {isShiftOpen && (
              <button
                type="button"
                onClick={() => setCloseShiftConfirmOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/15 px-4 py-2.5 text-xs font-bold text-rose-300 transition hover:bg-rose-500/25 cursor-pointer"
              >
                <PowerOff className="h-4 w-4" />
                <span>{t('doctor', 'closeDailyShiftBtn')}</span>
              </button>
            )}
          </div>

          {isShiftClosed ? (
            <div className="mt-6 space-y-5">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                <h2 className="text-lg font-extrabold text-white sm:text-xl">
                  {t('doctor', 'shiftClosedHeadingPrefix')} {selectedDayLabel}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  {t('doctor', 'shiftClosedDescPrefix')} {selectedDayKey}{' '}
                  {t('doctor', 'shiftClosedDescSuffix')}
                </p>

                <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#2dd4bf]" />
                      {t('doctor', 'completedVisits')}
                    </p>
                    <p className="mt-1.5 text-2xl font-extrabold text-white">
                      {shiftState.summary?.completedCount ?? 0}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                      <Clock className="h-3.5 w-3.5 text-amber-400" />
                      {t('doctor', 'unattendedCancelled')}
                    </p>
                    <p className="mt-1.5 text-2xl font-extrabold text-white">
                      {shiftState.summary?.cancelledWaitingCount ?? 0}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                      <Banknote className="h-3.5 w-3.5 text-emerald-400" />
                      {t('doctor', 'shiftRevenue')}
                    </p>
                    <p className="mt-1.5 text-2xl font-extrabold text-[#2dd4bf]">
                      {shiftState.summary?.totalRevenue ?? 0} {t('common', 'egp')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleStartShift(selectedDayKey)}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-[#14b8a6] py-4 text-sm font-extrabold text-[#042325] shadow-lg shadow-teal-500/20 transition hover:bg-[#2dd4bf] cursor-pointer"
                >
                  <PlayCircle className="h-5 w-5" />
                  <span>
                    {t('doctor', 'startNewShiftPrefix')} ({selectedDayLabel})
                  </span>
                </button>

                {selectedDayKey === todayKey && (
                  <button
                    type="button"
                    onClick={() => setSelectedDayKey(tomorrowKey)}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 py-4 text-sm font-bold text-white transition hover:bg-white/15 cursor-pointer"
                  >
                    <span>
                      {t('doctor', 'viewTomorrowShift')} ({tomorrowCount}{' '}
                      {tomorrowCount === 1
                        ? t('doctor', 'bookingSingular')
                        : t('doctor', 'bookingPlural')}
                      )
                    </span>
                    <ForwardArrow className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ) : isShiftScheduled ? (
            <div className="mt-6 space-y-5">
              <div className="rounded-2xl border border-sky-400/25 bg-sky-500/10 p-6">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-300">
                    <CalendarClock className="h-6 w-6" />
                  </span>
                  <div>
                    <h2 className="text-lg font-extrabold text-white">
                      {t('doctor', 'upcomingShiftPrefix')} {selectedDayLabel}
                    </h2>
                    <p className="mt-1 text-xs leading-5 text-slate-300">
                      {t('doctor', 'upcomingShiftDesc1')}{' '}
                      <strong className="text-white">{selectedDayKey}</strong>{' '}
                      {t('doctor', 'upcomingShiftDesc2')}{' '}
                      <strong className="text-sky-300">
                        {dayQueue.length}{' '}
                        {dayQueue.length === 1
                          ? t('doctor', 'preBookedPatientSingular')
                          : t('doctor', 'preBookedPatientPlural')}
                      </strong>
                      {t('doctor', 'upcomingShiftDesc3')}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleStartShift(selectedDayKey)}
                className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#14b8a6] py-4 text-sm font-extrabold text-[#042325] shadow-lg shadow-teal-500/20 transition hover:bg-[#2dd4bf] sm:text-base cursor-pointer"
              >
                <PlayCircle className="h-5 w-5" />
                <span>
                  {t('doctor', 'startDailyShiftFor')} {selectedDayLabel}
                </span>
              </button>
            </div>
          ) : (
            <>
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-[#14b8a6]/35 bg-[#0f2b31]/70 p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-[#2dd4bf]/25 bg-[#0d9488]/25 px-3 py-1 text-[11px] font-bold text-[#2dd4bf]">
                      {t('doctor', 'insideRoomNow')}
                    </span>
                    <span className="text-2xl font-extrabold text-[#2dd4bf]">
                      {currentPatient ? `#${currentPatient.ticketNumber}` : '—'}
                    </span>
                  </div>

                  {currentPatient ? (
                    <div className="mt-5">
                      <p className="text-[11px] font-medium text-slate-400">
                        {t('doctor', 'currentPatient')}
                      </p>
                      <p className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
                        {currentPatient.patientName}
                      </p>
                      <p className="mt-1.5 text-xs text-slate-300">
                        {t('doctor', 'slotWord')} {formatSlotDisplay(currentPatient.slot, lang)} •{' '}
                        {formatVisitNote(currentPatient.notes, lang)}
                      </p>
                    </div>
                  ) : (
                    <div className="mt-5">
                      <p className="text-base font-bold text-slate-300">
                        {t('doctor', 'noPatientInside')}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {t('doctor', 'waitForBookingsPrefix')} {selectedDayLabel}{' '}
                        {t('doctor', 'waitForBookingsSuffix')}
                      </p>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-amber-400/35 bg-[#182130]/85 p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-amber-400/25 bg-amber-500/20 px-3 py-1 text-[11px] font-bold text-amber-300">
                      {t('doctor', 'nextPatientUp')}
                    </span>
                    <span className="text-2xl font-extrabold text-amber-400">
                      {nextPatient ? `#${nextPatient.ticketNumber}` : '—'}
                    </span>
                  </div>

                  {nextPatient ? (
                    <div className="mt-5">
                      <p className="text-[11px] font-medium text-slate-400">
                        {t('doctor', 'upcomingPatient')}
                      </p>
                      <p className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
                        {nextPatient.patientName}
                      </p>
                      <p className="mt-2 flex items-center gap-1.5 text-[11.5px] font-medium text-amber-300/90">
                        <Bell className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                        <span>{t('doctor', 'instantAlertHint')}</span>
                      </p>
                    </div>
                  ) : (
                    <div className="mt-5">
                      <p className="text-base font-bold text-slate-300">
                        {t('doctor', 'queueIsClear')}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {t('doctor', 'noMoreWaitingPrefix')} {selectedDayLabel}.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                disabled={!nextPatient && !currentPatient}
                onClick={handleAdmitNext}
                className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#14b8a6] py-4 text-sm font-extrabold text-[#042325] shadow-lg shadow-teal-500/20 transition hover:bg-[#2dd4bf] disabled:cursor-not-allowed disabled:opacity-45 sm:text-base cursor-pointer"
              >
                <UserCheck className="h-5 w-5" />
                <span>
                  {nextPatient
                    ? `${t('doctor', 'admitNextPatient')} (${nextPatient.patientName} - #${nextPatient.ticketNumber})`
                    : currentPatient
                      ? `${t('doctor', 'finishConsultation')} (${currentPatient.patientName} - #${currentPatient.ticketNumber})`
                      : `${t('doctor', 'allConsultationsDonePrefix')} ${selectedDayLabel}`}
                </span>
              </button>
            </>
          )}
        </section>

        <section className="overflow-hidden rounded-[24px] border border-slate-200/90 bg-white shadow-xs dark:border-slate-800 dark:bg-[#0f1c24]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-6 dark:border-slate-800">
            <div>
              <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 sm:text-lg dark:text-white">
                <Calendar className="h-5 w-5 text-[#0d9488] dark:text-[#2dd4bf]" />
                <span>
                  {t('doctor', 'bookingsListPrefix')} {selectedDayLabel}
                </span>
              </h2>
              <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                {t('doctor', 'showingOnlyForPrefix')} {selectedDayKey} ({slotDuration}{' '}
                {t('doctor', 'minuteIntervalsSuffix')})
              </p>
            </div>

            <button
              type="button"
              disabled={isShiftClosed}
              onClick={() => setWalkInOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0c1424] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#16233b] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#0d9488] dark:hover:bg-[#0f766e] cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              <span>{t('doctor', 'addWalkInBtn')}</span>
            </button>
          </div>

          {dayQueue.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                {isShiftClosed
                  ? `${t('doctor', 'noArchivedBookingsPrefix')} ${selectedDayLabel}.`
                  : `${t('doctor', 'noScheduledBookingsPrefix')} ${selectedDayLabel} (${selectedDayKey}) ${t('doctor', 'yetSuffix')}`}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-start text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wide text-slate-400 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                    <th className="px-6 py-3.5 text-start">{t('doctor', 'colTicket')}</th>
                    <th className="px-6 py-3.5 text-start">{t('doctor', 'colPatientName')}</th>
                    <th className="px-6 py-3.5 text-start">{t('doctor', 'colTimeSlot')}</th>
                    <th className="px-6 py-3.5 text-start">{t('doctor', 'colNotes')}</th>
                    <th className="px-6 py-3.5 text-end">{t('doctor', 'colQueueStatus')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {dayQueue.map((item) => {
                    const isCompleted = item.status === 'completed'
                    const isInside = item.status === 'in_progress'
                    const isUpNext = isShiftOpen && nextPatient?.id === item.id
                    const waitingIndex = waitingPatients.findIndex((w) => w.id === item.id)
                    const turnsLeft =
                      waitingIndex >= 0 ? waitingIndex + (currentPatient ? 1 : 0) : 0

                    return (
                      <tr
                        key={item.id}
                        className={cn(
                          'transition-colors',
                          isInside && 'bg-[#f0fdfa] dark:bg-[#0d9488]/15',
                          isUpNext && 'bg-[#fefce8] dark:bg-amber-500/10',
                          isCompleted && 'opacity-60'
                        )}
                      >
                        <td className="px-6 py-4 font-extrabold text-slate-800 dark:text-white">
                          #{item.ticketNumber}
                        </td>

                        <td className="px-6 py-4">
                          <p className="font-extrabold text-slate-900 dark:text-white">
                            {item.patientName}
                          </p>
                          <p className="mt-0.5 text-[11px] font-medium text-slate-400">
                            {item.phone}
                          </p>
                        </td>

                        <td className="px-6 py-4 text-xs font-bold text-slate-700 dark:text-slate-300">
                          {formatSlotDisplay(item.slot, lang)}
                        </td>

                        <td className="px-6 py-4 text-xs font-medium text-slate-500 dark:text-slate-400">
                          <div className="flex flex-wrap items-center gap-2">
                            <span>{formatVisitNote(item.notes, lang)}</span>
                            {item.paymentMethod === 'visa' && (
                              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200/70 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                                <CreditCard className="h-3 w-3" />
                                {t('doctor', 'paidVisaBadge')}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-6 py-4 text-end">
                          {isCompleted && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                              <Check className="h-3 w-3" />
                              {t('doctor', 'badgeCompleted')}
                            </span>
                          )}

                          {isInside && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0d9488] px-3 py-1 text-[11px] font-bold text-white shadow-xs">
                              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                              {t('doctor', 'badgeInsideNow')}
                            </span>
                          )}

                          {isUpNext && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1 text-[11px] font-bold text-white shadow-xs">
                              <Bell className="h-3 w-3" />
                              {t('doctor', 'badgeUpNext')}
                            </span>
                          )}

                          {!isCompleted && !isInside && !isUpNext && (
                            <span className="inline-flex items-center rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-600 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300">
                              {isShiftScheduled
                                ? `${t('doctor', 'badgeScheduled')} (#${item.ticketNumber})`
                                : `${t('doctor', 'badgeWaitingPrefix')}${turnsLeft} ${t('doctor', 'badgeWaitingSuffix')}`}
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <WalkInModal
        isOpen={walkInOpen}
        nextTicketNumber={nextWalkInTicket}
        nextSlot={nextWalkInSlot}
        onClose={() => setWalkInOpen(false)}
        onAdd={handleAddWalkIn}
      />

      {closeShiftConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#0f1c24]">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                  <AlertTriangle className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    {t('doctor', 'closeShiftModalTitlePrefix')} {selectedDayLabel}
                    {lang === 'ar' ? '؟' : '?'}
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {selectedDayKey} — {doctorName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCloseShiftConfirmOpen(false)}
                aria-label={t('common', 'close')}
                className="rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-xs leading-6 font-medium text-slate-600 dark:text-slate-300">
              {t('doctor', 'closeShiftModalDesc1')}{' '}
              <strong className="font-bold text-slate-900 dark:text-white">
                {waitingPatients.length}{' '}
                {waitingPatients.length === 1
                  ? t('doctor', 'remainingTicketSingular')
                  : t('doctor', 'remainingTicketPlural')}
              </strong>{' '}
              {t('doctor', 'closeShiftModalDesc2')}{' '}
              <strong className="text-slate-900 dark:text-white">{selectedDayKey}</strong>{' '}
              {t('doctor', 'closeShiftModalDesc3')}
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={handleConfirmCloseShift}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 py-3 text-xs font-bold text-white shadow-md shadow-rose-600/20 transition hover:bg-rose-700 cursor-pointer"
              >
                <PowerOff className="h-4 w-4" />
                <span>{t('doctor', 'confirmCloseShiftBtn')}</span>
              </button>
              <button
                type="button"
                onClick={() => setCloseShiftConfirmOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              >
                {t('common', 'cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
