import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Stethoscope,
} from 'lucide-react'
import { BookingPaymentView } from '@/components/patient/BookingPaymentView'
import { useSettings } from '@/hooks/useSettings'
import {
  formatClinicAddress,
  formatDoctorTitle,
  formatSlotDisplay,
} from '@/i18n/translations'
import { cn } from '@/utils/cn'
import {
  format24To12,
  formatDateKeyLabel,
  generateSlotsFromHours,
  getBookedSlotsForDoctorDay,
  getDateKeyByOffset,
  getDoctorShiftState,
} from '@/utils/queueStore'

function buildNextDays(lang) {
  return [0, 1, 2].map((offset) => {
    const key = getDateKeyByOffset(offset)
    return {
      index: offset,
      key,
      label: formatDateKeyLabel(key, lang),
    }
  })
}

export function DoctorBookingView({ doctor, onBack, onConfirm, bookingError }) {
  const { lang, isRTL, t } = useSettings()
  const BackArrow = isRTL ? ArrowRight : ArrowLeft

  const days = useMemo(() => buildNextDays(lang), [lang])
  const [step, setStep] = useState('schedule')
  const [selectedDayIndex, setSelectedDayIndex] = useState(0)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [slotFilter, setSlotFilter] = useState('all')
  const [notes, setNotes] = useState('')

  const selectedDay = days[selectedDayIndex]
  const slotMinutes = Number(doctor.slotDuration) || 15
  const selectedDayShift = getDoctorShiftState(doctor.id, selectedDay.key)
  const isSelectedDayUnavailable =
    selectedDayShift.status === 'closed' ||
    (selectedDayIndex === 0 && doctor.onlineBookingEnabled === false)

  const allSlots = useMemo(
    () => generateSlotsFromHours(doctor.workFrom, doctor.workTo, slotMinutes),
    [doctor.workFrom, doctor.workTo, slotMinutes]
  )

  const bookedSlots = useMemo(
    () => getBookedSlotsForDoctorDay(doctor.id, selectedDay.key),
    [doctor.id, selectedDay.key]
  )

  const displayedSlots = useMemo(() => {
    if (slotFilter === 'available') {
      return allSlots.filter((slot) => !bookedSlots.includes(slot))
    }
    if (slotFilter === 'booked') {
      return allSlots.filter((slot) => bookedSlots.includes(slot))
    }
    return allSlots
  }, [allSlots, bookedSlots, slotFilter])

  const handleToggleFilter = (nextFilter) => {
    setSlotFilter((prev) => (prev === nextFilter ? 'all' : nextFilter))
  }

  const handleDayChange = (dayIndex) => {
    setSelectedDayIndex(dayIndex)
    setSelectedSlot(null)
    setSlotFilter('all')
  }

  const handleProceedToPayment = (e) => {
    e.preventDefault()
    if (!selectedSlot) return
    setStep('payment')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleConfirmPayment = ({ paymentMethod, cardLast4 }) => {
    onConfirm({
      doctor,
      dayKey: selectedDay.key,
      dayLabel: selectedDay.label,
      slot: selectedSlot,
      notes: notes.trim(),
      paymentMethod,
      cardLast4,
    })
  }

  if (step === 'payment' && selectedSlot) {
    return (
      <BookingPaymentView
        doctor={doctor}
        dayLabel={selectedDay.label}
        slot={selectedSlot}
        notes={notes.trim()}
        bookingError={bookingError}
        onBack={() => {
          setStep('schedule')
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
        onConfirmPayment={handleConfirmPayment}
      />
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
        >
          <BackArrow className="h-4 w-4" />
          <span>{t('patient', 'backToDoctorsList')}</span>
        </button>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-[#0f1c24]">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#ccfbf1] bg-[#f0fdfa] text-[#0d9488] dark:border-[#2dd4bf]/20 dark:bg-[#0d9488]/15 dark:text-[#2dd4bf]">
            <Stethoscope className="h-7 w-7" />
          </span>
          <div>
            <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl dark:text-white">
              {doctor.name}
            </h1>
            <p className="mt-0.5 text-xs font-bold text-[#0d9488] dark:text-[#2dd4bf]">
              {formatDoctorTitle(doctor.specialty, lang)}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0d9488] dark:text-[#2dd4bf]" />
                {formatClinicAddress(doctor.address, doctor.area, lang)} ({doctor.distanceKm}{' '}
                {t('common', 'km')})
              </span>
              {doctor.workFrom && doctor.workTo && (
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <Clock className="h-3.5 w-3.5 text-[#0d9488] dark:text-[#2dd4bf]" />
                  {formatSlotDisplay(format24To12(doctor.workFrom), lang)} –{' '}
                  {formatSlotDisplay(format24To12(doctor.workTo), lang)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/80 px-5 py-3 text-center dark:border-slate-700 dark:bg-slate-900/70">
          <p className="text-[10.5px] font-semibold text-slate-400">
            {t('patient', 'consultationFeeLabel')}
          </p>
          <p className="mt-0.5 text-lg font-extrabold text-slate-900 dark:text-white">
            {doctor.fee} {t('common', 'egp')}
          </p>
        </div>
      </section>

      <form
        onSubmit={handleProceedToPayment}
        className="space-y-7 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7 dark:border-slate-800 dark:bg-[#0f1c24]"
      >
        {bookingError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            {bookingError}
          </div>
        )}

        <div>
          <h2 className="mb-3.5 flex items-center gap-2 text-sm font-extrabold text-slate-900 sm:text-base dark:text-white">
            <Calendar className="h-4 w-4 text-[#0d9488] dark:text-[#2dd4bf]" />
            <span>{t('patient', 'chooseVisitDay')}</span>
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {days.map((day) => {
              const isSelected = selectedDayIndex === day.index
              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => handleDayChange(day.index)}
                  className={cn(
                    'rounded-xl border py-3 text-xs font-bold transition sm:text-sm cursor-pointer',
                    isSelected
                      ? 'border-[#0d9488] bg-[#0d9488] text-white shadow-md shadow-teal-600/20'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#5eead4] hover:bg-[#f0fdfa] dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-[#2dd4bf]/50 dark:hover:bg-slate-800'
                  )}
                >
                  {day.label}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 sm:text-base dark:text-white">
              <Clock className="h-4 w-4 text-[#0d9488] dark:text-[#2dd4bf]" />
              <span>
                {t('patient', 'chooseTimeSlotPrefix')} ({slotMinutes}{' '}
                {t('patient', 'minutesPerVisit')})
              </span>
            </h2>

            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setSlotFilter('all')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 transition cursor-pointer',
                  slotFilter === 'all'
                    ? 'bg-slate-200/90 text-slate-900 dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                )}
              >
                {t('patient', 'filterAll')} ({allSlots.length})
              </button>

              <button
                type="button"
                onClick={() => handleToggleFilter('available')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 transition cursor-pointer',
                  slotFilter === 'available'
                    ? 'bg-slate-200/90 text-slate-900 ring-1 ring-slate-300 dark:bg-slate-700 dark:text-white dark:ring-slate-500'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                )}
              >
                <span className="h-2.5 w-2.5 rounded-full border border-slate-400 bg-white dark:border-slate-500 dark:bg-slate-800" />
                {t('patient', 'filterAvailable')} ({allSlots.length - bookedSlots.length})
              </button>

              <button
                type="button"
                onClick={() => handleToggleFilter('booked')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 transition cursor-pointer',
                  slotFilter === 'booked'
                    ? 'bg-slate-200/90 text-slate-800 ring-1 ring-slate-300 dark:bg-slate-700 dark:text-slate-100 dark:ring-slate-500'
                    : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                )}
              >
                <span className="h-2.5 w-2.5 rounded-full bg-slate-400 dark:bg-slate-500" />
                {t('patient', 'filterBooked')} ({bookedSlots.length})
              </button>
            </div>
          </div>

          {isSelectedDayUnavailable ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center text-xs font-bold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
              {selectedDayShift.status === 'closed'
                ? `${t('patient', 'shiftClosedNoticePrefix')} ${selectedDay.label} ${t('patient', 'shiftClosedNoticeSuffix')}`
                : t('patient', 'onlinePausedNotice')}
            </div>
          ) : displayedSlots.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
              {slotFilter === 'booked'
                ? t('patient', 'noBookedSlots')
                : t('patient', 'noAvailableSlots')}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {displayedSlots.map((slot) => {
                const isBooked = bookedSlots.includes(slot)
                const isSelected = selectedSlot === slot

                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={isBooked}
                    onClick={() => setSelectedSlot(slot)}
                    className={cn(
                      'flex min-h-[60px] flex-col items-center justify-center rounded-xl border px-3 py-2.5 text-center transition',
                      isBooked
                        ? 'border-slate-200/80 bg-slate-100/90 text-slate-400 cursor-not-allowed dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-600'
                        : isSelected
                          ? 'border-[#0d9488] bg-[#0d9488] text-white shadow-md shadow-teal-600/20 cursor-pointer'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-[#0d9488] hover:bg-[#f0fdfa] cursor-pointer dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-[#2dd4bf] dark:hover:bg-slate-800'
                    )}
                  >
                    <span
                      className={cn(
                        'text-xs font-extrabold sm:text-sm',
                        isBooked && 'line-through decoration-slate-300 dark:decoration-slate-600'
                      )}
                    >
                      {formatSlotDisplay(slot, lang)}
                    </span>
                    {isBooked && (
                      <span className="mt-0.5 text-[10px] font-semibold text-slate-400 dark:text-slate-600">
                        {t('patient', 'slotBooked')}
                      </span>
                    )}
                    {isSelected && (
                      <span className="mt-0.5 text-[10px] font-semibold text-teal-100">
                        {t('patient', 'slotSelected')}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div>
          <label
            htmlFor="visit-notes"
            className="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-300"
          >
            {t('patient', 'notesLabel')}
          </label>
          <input
            id="visit-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t('patient', 'notesPlaceholder')}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-[#0d9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
          />
        </div>

        <button
          type="submit"
          disabled={!selectedSlot}
          className={cn(
            'flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold transition',
            selectedSlot
              ? 'bg-[#0d9488] text-white shadow-lg shadow-teal-600/25 hover:bg-[#0f766e] cursor-pointer'
              : 'bg-slate-200/80 text-slate-500 cursor-not-allowed dark:bg-slate-800 dark:text-slate-500'
          )}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>
            {selectedSlot
              ? `${t('patient', 'bookAppointmentAt')} (${selectedDay.label} ${t('patient', 'atConnector')} ${formatSlotDisplay(selectedSlot, lang)})`
              : t('patient', 'selectSlotPrompt')}
          </span>
        </button>
      </form>
    </div>
  )
}
