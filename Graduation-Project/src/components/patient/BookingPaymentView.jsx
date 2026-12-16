import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react'
import { useSettings } from '@/hooks/useSettings'
import {
  formatClinicAddress,
  formatDoctorTitle,
  formatSlotDisplay,
} from '@/i18n/translations'
import { cn } from '@/utils/cn'

function formatCardNumber(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export function BookingPaymentView({
  doctor,
  dayLabel,
  slot,
  notes,
  bookingError,
  onBack,
  onConfirmPayment,
}) {
  const { lang, isRTL, t } = useSettings()
  const BackArrow = isRTL ? ArrowRight : ArrowLeft

  const [paymentMethod, setPaymentMethod] = useState('visa')
  const [cardHolder, setCardHolder] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')
  const [paymentError, setPaymentError] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  const validateVisa = () => {
    if (cardHolder.trim().length < 3) {
      return t('patient', 'errCardHolder')
    }
    const rawDigits = cardNumber.replace(/\s/g, '')
    if (rawDigits.length !== 16) {
      return t('patient', 'errCardNumber')
    }
    const expMatch = /^(\d{2})\/(\d{2})$/.exec(expiry)
    if (!expMatch) {
      return t('patient', 'errExpiryFormat')
    }
    const month = Number(expMatch[1])
    if (month < 1 || month > 12) {
      return t('patient', 'errExpiryMonth')
    }
    if (!/^\d{3}$/.test(cvv)) {
      return t('patient', 'errCvv')
    }
    return ''
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (isProcessing) return
    setPaymentError('')

    if (paymentMethod === 'visa') {
      const err = validateVisa()
      if (err) {
        setPaymentError(err)
        return
      }
      const rawDigits = cardNumber.replace(/\s/g, '')
      setIsProcessing(true)
      window.setTimeout(() => {
        setIsProcessing(false)
        onConfirmPayment({
          paymentMethod: 'visa',
          cardLast4: rawDigits.slice(-4),
        })
      }, 650)
      return
    }

    onConfirmPayment({
      paymentMethod: 'cash',
      cardLast4: '',
    })
  }

  const displayError = paymentError || bookingError

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
        >
          <BackArrow className="h-4 w-4" />
          <span>{t('patient', 'backToAppointmentDetails')}</span>
        </button>
      </div>

      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-[#0f1c24]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#ccfbf1] bg-[#f0fdfa] text-[#0d9488] dark:border-[#2dd4bf]/20 dark:bg-[#0d9488]/15 dark:text-[#2dd4bf]">
              <Stethoscope className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-base font-extrabold text-slate-900 sm:text-lg dark:text-white">
                {doctor.name}
              </h1>
              <p className="text-xs font-bold text-[#0d9488] dark:text-[#2dd4bf]">
                {formatDoctorTitle(doctor.specialty, lang)}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#ccfbf1] bg-[#f0fdfa] px-4 py-2 text-center dark:border-[#2dd4bf]/25 dark:bg-[#0d9488]/15">
            <p className="text-[10px] font-semibold text-[#0f766e] dark:text-[#5eead4]">
              {t('patient', 'totalAmount')}
            </p>
            <p className="text-base font-extrabold text-[#0f766e] dark:text-white">
              {doctor.fee} {t('common', 'egp')}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#0d9488] dark:text-[#2dd4bf]" />
            <span>{dayLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#0d9488] dark:text-[#2dd4bf]" />
            <span>{formatSlotDisplay(slot, lang)}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <MapPin className="h-3.5 w-3.5 text-[#0d9488] dark:text-[#2dd4bf]" />
            <span>{formatClinicAddress(doctor.address, doctor.area, lang)}</span>
          </span>
        </div>

        {notes && (
          <p className="mt-2.5 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500 dark:bg-slate-900/70 dark:text-slate-300">
            <strong className="text-slate-700 dark:text-white">{t('common', 'notes')}:</strong>{' '}
            {notes}
          </p>
        )}
      </section>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7 dark:border-slate-800 dark:bg-[#0f1c24]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
            <CreditCard className="h-5 w-5 text-[#0d9488] dark:text-[#2dd4bf]" />
            <span>{t('patient', 'paymentMethodTitle')}</span>
          </h2>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0d9488] dark:text-[#2dd4bf]" />
            {t('patient', 'securePaymentBadge')}
          </span>
        </div>

        {displayError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            {displayError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setPaymentMethod('visa')
              setPaymentError('')
            }}
            className={cn(
              'flex items-center justify-between gap-3 rounded-2xl border p-4 text-start transition cursor-pointer',
              paymentMethod === 'visa'
                ? 'border-[1.5px] border-[#0d9488] bg-[#f0fdfa] shadow-xs dark:border-[#2dd4bf] dark:bg-[#0d9488]/15'
                : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:border-slate-600'
            )}
          >
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-xl',
                  paymentMethod === 'visa'
                    ? 'bg-[#0d9488] text-white'
                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                )}
              >
                <CreditCard className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {t('patient', 'visaTitle')}
                </p>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t('patient', 'visaSubtitle')}
                </p>
              </div>
            </div>
            <span className="rounded-md bg-[#1a1f71] px-2 py-0.5 text-[10px] font-black tracking-wider text-white">
              VISA
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPaymentMethod('cash')
              setPaymentError('')
            }}
            className={cn(
              'flex items-center justify-between gap-3 rounded-2xl border p-4 text-start transition cursor-pointer',
              paymentMethod === 'cash'
                ? 'border-[1.5px] border-[#0d9488] bg-[#f0fdfa] shadow-xs dark:border-[#2dd4bf] dark:bg-[#0d9488]/15'
                : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:border-slate-600'
            )}
          >
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-xl',
                  paymentMethod === 'cash'
                    ? 'bg-[#0d9488] text-white'
                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                )}
              >
                <Banknote className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {t('patient', 'cashTitle')}
                </p>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {t('patient', 'cashSubtitle')}
                </p>
              </div>
            </div>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {t('patient', 'cashBadge')}
            </span>
          </button>
        </div>

        {paymentMethod === 'visa' && (
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-700 dark:bg-slate-900/60">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="visa-holder"
                  className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  {t('patient', 'cardHolderLabel')}
                </label>
                <input
                  id="visa-holder"
                  type="text"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  placeholder={t('patient', 'cardHolderPlaceholder')}
                  autoFocus
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0d9488] focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2dd4bf]"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="visa-number"
                  className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  {t('patient', 'visaNumberLabel')}
                </label>
                <div className="relative">
                  <CreditCard className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="visa-number"
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    placeholder="4532 •••• •••• ••••"
                    maxLength={19}
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pe-16 ps-10 font-mono text-sm tracking-wider text-slate-800 placeholder:text-slate-400 focus:border-[#0d9488] focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2dd4bf]"
                  />
                  <span className="pointer-events-none absolute top-1/2 end-3 -translate-y-1/2 rounded bg-[#1a1f71] px-2 py-0.5 text-[10px] font-black tracking-wider text-white">
                    VISA
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="visa-expiry"
                  className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  {t('patient', 'expiryLabel')}
                </label>
                <input
                  id="visa-expiry"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={expiry}
                  onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                  placeholder="MM/YY"
                  maxLength={5}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 font-mono text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0d9488] focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2dd4bf]"
                />
              </div>

              <div>
                <label
                  htmlFor="visa-cvv"
                  className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  {t('patient', 'cvvLabel')}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="visa-cvv"
                    type="password"
                    inputMode="numeric"
                    dir="ltr"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                    placeholder="•••"
                    maxLength={3}
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pe-4 ps-10 font-mono text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0d9488] focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2dd4bf]"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200/80 pt-3 text-xs dark:border-slate-700">
              <span className="font-semibold text-slate-500 dark:text-slate-400">
                {t('patient', 'totalAmountDue')}
              </span>
              <span className="text-sm font-extrabold text-[#0f766e] dark:text-[#2dd4bf]">
                {doctor.fee} {t('common', 'egp')}
              </span>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isProcessing}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0d9488] py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-600/25 transition hover:bg-[#0f766e] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{t('patient', 'processingPayment')}</span>
            </>
          ) : paymentMethod === 'visa' ? (
            <>
              <CreditCard className="h-4 w-4" />
              <span>
                {t('patient', 'payWithVisaPrefix')} {doctor.fee} {t('common', 'egp')}{' '}
                {t('patient', 'payWithVisaSuffix')}
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4" />
              <span>{t('patient', 'confirmCashBooking')}</span>
            </>
          )}
        </button>
      </form>
    </div>
  )
}
