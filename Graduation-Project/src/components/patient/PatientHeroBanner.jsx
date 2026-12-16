import { Building2, ChevronDown, Clock, MapPin, Sparkles } from 'lucide-react'
import { RESIDENTIAL_AREAS } from '@/data/mockData'
import { useSettings } from '@/hooks/useSettings'
import { getCityLabel } from '@/i18n/translations'

export function PatientHeroBanner({
  userName,
  selectedCity,
  onCityChange,
  activeBooking,
  onTrackBooking,
}) {
  const { lang, t } = useSettings()
  const displayCity = getCityLabel(selectedCity, lang)

  return (
    <section className="mediqueue-dark-panel relative overflow-hidden rounded-[28px] p-7 text-white shadow-[0_22px_50px_-18px_rgba(7,35,40,0.45)] sm:p-10">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#5eead4]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {t('patient', 'welcomePrefix')} {userName || t('common', 'patient')}
            </span>
          </span>

          <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
            {t('patient', 'heroTitleStart')}{' '}
            <span className="text-[#2dd4bf]">{t('patient', 'heroTitleHighlight')}</span>
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300/90">
            {t('patient', 'heroDescStart')}
            <strong className="font-bold text-white">{displayCity}</strong>
            {t('patient', 'heroDescEnd')}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="relative">
              <MapPin className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[#2dd4bf]" />
              <select
                aria-label={t('patient', 'selectCityAria')}
                value={selectedCity}
                onChange={(e) => onCityChange(e.target.value)}
                className="appearance-none rounded-xl border border-white/15 bg-white/10 py-2.5 pe-9 ps-10 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/15 focus:border-[#2dd4bf] focus:outline-none sm:text-sm cursor-pointer"
              >
                {RESIDENTIAL_AREAS.map((city) => (
                  <option key={city} value={city} className="bg-[#09242e] text-white">
                    {getCityLabel(city, lang)}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 end-3 h-4 w-4 -translate-y-1/2 text-slate-300" />
            </div>

            {activeBooking && (
              <button
                type="button"
                onClick={onTrackBooking}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0d9488] px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-black/20 transition hover:bg-[#14b8a6] sm:text-sm cursor-pointer"
              >
                <Clock className="h-4 w-4" />
                <span>
                  {t('patient', 'trackMyBooking')} ({t('patient', 'ticketPrefix')}
                  {activeBooking.ticketNumber})
                </span>
              </button>
            )}
          </div>
        </div>

        <div className="hidden justify-center lg:col-span-4 lg:flex">
          <div className="flex h-52 w-52 items-center justify-center rounded-full bg-[#14b8a6]/10 ring-1 ring-[#2dd4bf]/15">
            <div className="flex h-36 w-36 items-center justify-center rounded-full bg-[#14b8a6]/15 ring-1 ring-[#2dd4bf]/20">
              <div className="flex h-20 w-20 flex-col items-center justify-center rounded-2xl bg-white/95 text-[#0f766e] shadow-xl">
                <Building2 className="h-9 w-9" strokeWidth={2} />
                <span className="mt-1 h-1.5 w-8 rounded-full bg-[#14b8a6]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
