import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Lock,
  MapPin,
  Phone,
  Stethoscope,
  User,
} from 'lucide-react'
import { LanguageToggle } from '@/components/LanguageToggle'
import { ThemeToggle } from '@/components/ThemeToggle'
import { MEDICAL_SPECIALTIES, RESIDENTIAL_AREAS } from '@/data/mockData'
import { useAuth } from '@/hooks/useAuth'
import { useSettings } from '@/hooks/useSettings'
import { getCityLabel, translateErrorMessage } from '@/i18n/translations'

export function AuthPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { register } = useAuth()
  const { lang, isRTL, t } = useSettings()

  const role = searchParams.get('role') === 'assistant' ? 'assistant' : 'patient'
  const isPatient = role === 'patient'
  const BackArrow = isRTL ? ArrowRight : ArrowLeft
  const ForwardChevron = isRTL ? ChevronLeft : ChevronRight

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [area, setArea] = useState(RESIDENTIAL_AREAS[0])
  const [specialty, setSpecialty] = useState(MEDICAL_SPECIALTIES[0])
  const [clinicAddress, setClinicAddress] = useState('')
  const [consultationFee, setConsultationFee] = useState('')
  const [workFrom, setWorkFrom] = useState('14:00')
  const [workTo, setWorkTo] = useState('21:00')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    const cleanPhone = phone.trim()
    if (name.trim().length < 3) {
      setError(t('auth', 'errFullName'))
      return
    }
    if (!/^01[0125]\d{8}$/.test(cleanPhone)) {
      setError(t('auth', 'errInvalidPhone'))
      return
    }
    if (!isPatient && clinicAddress.trim().length < 5) {
      setError(t('auth', 'errClinicAddress'))
      return
    }
    const parsedFee = Number(consultationFee)
    if (!isPatient && (!consultationFee || Number.isNaN(parsedFee) || parsedFee < 50)) {
      setError(t('auth', 'errFee'))
      return
    }
    if (!isPatient && (!workFrom || !workTo || workTo <= workFrom)) {
      setError(t('auth', 'errWorkingHours'))
      return
    }
    if (password.length < 6) {
      setError(t('auth', 'errPasswordMin'))
      return
    }

    const result = register({
      role,
      name,
      phone: cleanPhone,
      area,
      specialty,
      clinicAddress,
      fee: parsedFee,
      workFrom,
      workTo,
      password,
    })

    if (result?.error) {
      setError(translateErrorMessage(result.error, lang))
      return
    }

    navigate(isPatient ? '/patient' : '/assistant')
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8f9f6] p-4 transition-colors sm:p-6 dark:bg-[#091217]">
      <div className="w-full max-w-[480px]">
        <div className="mb-4 flex items-center justify-between gap-2">
          <Link
            to="/choose-role"
            className="inline-flex items-center gap-2 rounded-xl border border-[#dfe5e2] bg-white px-4 py-2 text-xs font-bold text-[#4a5752] shadow-xs transition hover:bg-[#f4f7f5] hover:text-[#1e2522] dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <BackArrow className="h-4 w-4" />
            <span>{t('auth', 'changeRole')}</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="hidden text-xs font-bold text-[#64726d] transition hover:text-[#1e2522] sm:inline dark:text-slate-400 dark:hover:text-white"
            >
              {t('common', 'backToHome')}
            </Link>
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>

        <div className="rounded-[28px] border border-[#e6ebe8] bg-white p-7 shadow-[0_24px_60px_-20px_rgba(16,68,58,0.14)] sm:p-9 dark:border-slate-800 dark:bg-[#0f1c24] dark:shadow-black/40">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e9f5f1] text-[#15806a] dark:bg-[#0d9488]/20 dark:text-[#2dd4bf]">
              {isPatient ? (
                <User className="h-6 w-6" strokeWidth={2.2} />
              ) : (
                <Stethoscope className="h-6 w-6" strokeWidth={2.2} />
              )}
            </span>
            <h1 className="mt-4 text-2xl font-extrabold text-[#1e2522] dark:text-white">
              {isPatient ? t('auth', 'createPatientTitle') : t('auth', 'createDoctorTitle')}
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="signup-name"
                className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                {t('auth', 'fullName')}
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="signup-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={
                    isPatient
                      ? t('auth', 'patientNamePlaceholder')
                      : t('auth', 'doctorNamePlaceholder')
                  }
                  autoFocus
                  className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] py-3 pe-4 ps-10 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-[#167e6a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#167e6a]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="signup-phone"
                className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                {t('auth', 'phoneNumber')}
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="signup-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t('auth', 'phonePlaceholder')}
                  className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] py-3 pe-4 ps-10 text-start text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-[#167e6a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#167e6a]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                />
              </div>
            </div>

            {!isPatient && (
              <div>
                <label
                  htmlFor="signup-specialty"
                  className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  {t('auth', 'specialty')}
                </label>
                <div className="relative">
                  <Stethoscope className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#167e6a] dark:text-[#2dd4bf]" />
                  <select
                    id="signup-specialty"
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-[#f8fafc] py-3 pe-10 ps-10 text-sm font-medium text-slate-800 transition focus:border-[#167e6a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#167e6a]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900 cursor-pointer"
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
            )}

            <div>
              <label
                htmlFor="signup-area"
                className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                {isPatient ? t('auth', 'patientCityLabel') : t('auth', 'doctorCityLabel')}
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#167e6a] dark:text-[#2dd4bf]" />
                <select
                  id="signup-area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-[#f8fafc] py-3 pe-10 ps-10 text-sm font-medium text-slate-800 transition focus:border-[#167e6a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#167e6a]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900 cursor-pointer"
                >
                  {RESIDENTIAL_AREAS.map((item) => (
                    <option key={item} value={item}>
                      {getCityLabel(item, lang)}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 end-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
              </div>
            </div>

            {!isPatient && (
              <>
                <div>
                  <label
                    htmlFor="signup-address"
                    className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                  >
                    {t('auth', 'exactClinicAddress')}
                  </label>
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="signup-address"
                      type="text"
                      value={clinicAddress}
                      onChange={(e) => setClinicAddress(e.target.value)}
                      placeholder={t('auth', 'clinicAddressPlaceholder')}
                      className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] py-3 pe-4 ps-10 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-[#167e6a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#167e6a]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="signup-fee"
                    className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
                  >
                    {t('auth', 'consultationFee')}
                  </label>
                  <div className="relative">
                    <Banknote className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#167e6a] dark:text-[#2dd4bf]" />
                    <input
                      id="signup-fee"
                      type="number"
                      min="50"
                      max="5000"
                      step="10"
                      value={consultationFee}
                      onChange={(e) => setConsultationFee(e.target.value)}
                      placeholder={t('auth', 'feePlaceholder')}
                      className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] py-3 pe-14 ps-10 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-[#167e6a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#167e6a]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                    />
                    <span className="pointer-events-none absolute top-1/2 end-3.5 -translate-y-1/2 text-xs font-bold text-slate-400">
                      {t('common', 'egp')}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                    {t('auth', 'workingHours')}
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="work-from"
                        className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400"
                      >
                        {t('auth', 'from')}
                      </label>
                      <div className="relative">
                        <Clock className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-[#167e6a] dark:text-[#2dd4bf]" />
                        <input
                          id="work-from"
                          type="time"
                          value={workFrom}
                          onChange={(e) => setWorkFrom(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] py-2.5 pe-3 ps-9 text-sm font-medium text-slate-800 transition focus:border-[#167e6a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#167e6a]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="work-to"
                        className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400"
                      >
                        {t('auth', 'to')}
                      </label>
                      <div className="relative">
                        <Clock className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-[#167e6a] dark:text-[#2dd4bf]" />
                        <input
                          id="work-to"
                          type="time"
                          value={workTo}
                          onChange={(e) => setWorkTo(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] py-2.5 pe-3 ps-9 text-sm font-medium text-slate-800 transition focus:border-[#167e6a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#167e6a]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="signup-password"
                className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                {t('auth', 'password')}
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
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
              <span>
                {isPatient ? t('auth', 'createPatientTitle') : t('auth', 'createDoctorTitle')}
              </span>
              <ForwardChevron className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs font-medium text-[#64726d] dark:text-slate-400">
            {t('auth', 'alreadyHaveAccount')}{' '}
            <Link
              to="/login"
              className="font-bold text-[#167e6a] hover:underline dark:text-[#2dd4bf]"
            >
              {t('auth', 'logInLink')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
