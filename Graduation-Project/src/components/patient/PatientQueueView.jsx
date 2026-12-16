import { useEffect, useRef } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  BellRing,
  CalendarPlus,
  Clock,
  CreditCard,
  MapPin,
  Trash2,
} from 'lucide-react'
import { useSettings } from '@/hooks/useSettings'
import {
  formatClinicAddress,
  formatDoctorTitle,
  formatSlotDisplay,
  formatVisitNote,
} from '@/i18n/translations'
import { formatDateKeyLabel } from '@/utils/queueStore'

export function PatientQueueView({ activeBooking, onBookNew, onCancelBooking }) {
  const { lang, isRTL, t, notificationPrefs, playAlertChime } = useSettings()
  const lastSoundKeyRef = useRef(null)
  const BackArrow = isRTL ? ArrowRight : ArrowLeft

  const patientsAhead = activeBooking
    ? typeof activeBooking.patientsAhead === 'number'
      ? activeBooking.patientsAhead
      : Math.max(0, activeBooking.ticketNumber - activeBooking.currentTicket)
    : null

  const isScheduledFuture = Boolean(
    activeBooking && activeBooking.shiftStatus === 'scheduled'
  )
  const isNowInside = Boolean(
    activeBooking &&
      !isScheduledFuture &&
      (activeBooking.status === 'in_progress' || patientsAhead === 0)
  )
  const alertThreshold = notificationPrefs?.alertThreshold || 1
  const isWithinProximity = Boolean(
    activeBooking &&
      !isScheduledFuture &&
      !isNowInside &&
      patientsAhead > 0 &&
      patientsAhead <= alertThreshold
  )

  useEffect(() => {
    if (!activeBooking || (!isNowInside && !isWithinProximity)) return
    const key = `${activeBooking.id}:${activeBooking.currentTicket}:${patientsAhead}`
    if (lastSoundKeyRef.current !== key) {
      lastSoundKeyRef.current = key
      if (notificationPrefs?.alertSoundEnabled) {
        playAlertChime()
      }
    }
  }, [
    activeBooking,
    isNowInside,
    isWithinProximity,
    patientsAhead,
    notificationPrefs?.alertSoundEnabled,
    playAlertChime,
  ])

  if (!activeBooking) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xs dark:border-slate-800 dark:bg-[#0f1c24]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f0fdfa] text-[#0d9488] dark:bg-[#0d9488]/20 dark:text-[#2dd4bf]">
          <Clock className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
          {t('patient', 'noActiveQueueTitle')}
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {t('patient', 'noActiveQueueDesc')}
        </p>
        <button
          type="button"
          onClick={onBookNew}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0d9488] px-6 py-3 text-sm font-bold text-white shadow-md shadow-teal-600/20 transition hover:bg-[#0f766e] cursor-pointer"
        >
          <CalendarPlus className="h-4 w-4" />
          <span>{t('patient', 'bookAppointmentCta')}</span>
        </button>
      </div>
    )
  }

  const localizedDayLabel = activeBooking.dayKey
    ? formatDateKeyLabel(activeBooking.dayKey, lang)
    : activeBooking.dayLabel || ''

  const estimatedMinutes = patientsAhead * 15
  const isUpNext = !isScheduledFuture && !isNowInside && patientsAhead === 1

  const statusHeadline = isScheduledFuture
    ? `${t('patient', 'scheduledStatusPrefix')} (${localizedDayLabel})`
    : isNowInside
      ? t('patient', 'yourTurnNow')
      : isUpNext
        ? t('patient', 'youreNext')
        : `${patientsAhead} ${t('patient', 'patientsAheadSuffix')}`

  const waitLabel = isScheduledFuture
    ? t('patient', 'shiftNotStarted')
    : isNowInside
      ? t('patient', 'enterRoomNow')
      : `${t('patient', 'approxPrefix')} ${estimatedMinutes} ${t('patient', 'minutesWord')}`

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <button
          type="button"
          onClick={onBookNew}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
        >
          <BackArrow className="h-4 w-4" />
          <span>{t('common', 'backToHome')}</span>
        </button>
      </div>

      {(isNowInside || isWithinProximity) && (
        <div
          className={
            isNowInside
              ? 'flex items-center gap-3 rounded-2xl border border-[#2dd4bf] bg-[#f0fdfa] px-5 py-4 text-sm font-extrabold text-[#0f766e] shadow-sm dark:border-[#2dd4bf]/40 dark:bg-[#0d9488]/20 dark:text-[#5eead4]'
              : 'flex items-center gap-3 rounded-2xl border border-amber-300 bg-[#fefce8] px-5 py-4 text-sm font-extrabold text-amber-800 shadow-sm dark:border-amber-400/35 dark:bg-amber-500/15 dark:text-amber-300'
          }
        >
          <BellRing
            className={
              isNowInside
                ? 'h-5 w-5 shrink-0 animate-bounce text-[#0d9488] dark:text-[#2dd4bf]'
                : 'h-5 w-5 shrink-0 animate-bounce text-amber-500 dark:text-amber-400'
            }
          />
          <span>
            {isNowInside
              ? `${t('patient', 'alertNowInsidePrefix')}${activeBooking.ticketNumber}${t('patient', 'alertNowInsideSuffix')}`
              : patientsAhead === 1
                ? `${t('patient', 'alertUpNextPrefix')}${activeBooking.currentTicket} ${t('patient', 'alertUpNextSuffix')}`
                : `${t('patient', 'alertSoonPrefix')} ${patientsAhead} ${t('patient', 'alertSoonMiddle')}${estimatedMinutes} ${t('patient', 'alertSoonSuffix')}`}
          </span>
        </div>
      )}

      <section className="overflow-hidden rounded-[28px] border border-white/5 bg-[#0c1424] p-7 text-white shadow-[0_24px_60px_-18px_rgba(12,20,36,0.55)] sm:p-9 dark:border-slate-800">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#2dd4bf]/25 bg-[#0d9488]/20 px-3.5 py-1 text-xs font-bold text-[#2dd4bf]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#2dd4bf]" />
              <span>{t('patient', 'liveConnectedBadge')}</span>
            </span>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {activeBooking.doctorName}
            </h1>

            <p className="mt-1.5 text-xs font-medium text-slate-400 sm:text-sm">
              {formatDoctorTitle(activeBooking.specialty, lang)} • {localizedDayLabel} (
              {formatSlotDisplay(activeBooking.slot, lang)})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeBooking.paymentMethod === 'visa' ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-300">
                <CreditCard className="h-3.5 w-3.5" />
                <span>
                  {t('patient', 'paidVisaPrefix')}{' '}
                  {activeBooking.cardLast4 ? `•••• ${activeBooking.cardLast4}` : ''}
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/25 bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-300">
                <Banknote className="h-3.5 w-3.5" />
                <span>
                  {t('patient', 'payAtClinicPrefix')} ({activeBooking.fee || 300}{' '}
                  {t('common', 'egp')})
                </span>
              </span>
            )}

            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-slate-300">
              {t('patient', 'bookingIdLabel')}{' '}
              <span className="font-extrabold text-[#2dd4bf]">
                {activeBooking.bookingCode || 'MQ-9484'}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-7 text-center">
            <p className="text-xs font-semibold text-slate-400">
              {t('patient', 'currentTurnInClinic')}
            </p>
            <p className="mt-2.5 text-4xl font-extrabold tracking-tight text-[#2dd4bf]">
              {isScheduledFuture || !activeBooking.currentTicket
                ? '—'
                : `#${activeBooking.currentTicket}`}
            </p>
            <p className="mt-2.5 text-[11px] font-medium text-slate-500">
              {isScheduledFuture
                ? `${t('patient', 'startsOnPrefix')} ${localizedDayLabel}`
                : t('patient', 'updatedLiveDesc')}
            </p>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-[#14b8a6]/75 bg-[#0f2c33]/75 px-5 py-7 text-center shadow-lg shadow-teal-950/40">
            <p className="text-xs font-bold text-[#5eead4]">
              {t('patient', 'yourTicketNumber')}
            </p>
            <p className="mt-2.5 text-4xl font-extrabold tracking-tight text-white">
              #{activeBooking.ticketNumber}
            </p>
            <p className="mt-2.5 text-xs font-bold text-[#2dd4bf]">
              {t('patient', 'yourSlotPrefix')} {formatSlotDisplay(activeBooking.slot, lang)}
            </p>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-7 text-center">
            <p className="text-xs font-semibold text-slate-400">
              {t('patient', 'statusAndWait')}
            </p>
            <p className="mt-2.5 text-2xl font-extrabold text-white">{statusHeadline}</p>
            <p className="mt-2.5 text-xs font-bold text-amber-400">{waitLabel}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
              <MapPin className="h-4 w-4 text-[#2dd4bf]" />
              <span>{formatClinicAddress(activeBooking.address, '', lang)}</span>
            </span>

            {activeBooking.notes && (
              <span className="rounded-lg bg-white/5 px-3 py-1 text-slate-300">
                {t('common', 'notes')}: {formatVisitNote(activeBooking.notes, lang)}
              </span>
            )}
          </div>

          {!isNowInside && onCancelBooking && (
            <button
              type="button"
              onClick={onCancelBooking}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-300 transition hover:bg-rose-500/20 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t('patient', 'cancelBookingBtn')}</span>
            </button>
          )}
        </div>
      </section>
    </div>
  )
}
