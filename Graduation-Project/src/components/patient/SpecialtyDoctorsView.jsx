import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Calendar, MapPin, Star, Stethoscope } from 'lucide-react'
import { useSettings } from '@/hooks/useSettings'
import { formatClinicAddress, formatDoctorTitle, getCityLabel } from '@/i18n/translations'
import { cn } from '@/utils/cn'

export function SpecialtyDoctorsView({
  specialty,
  selectedCity,
  doctors,
  onBack,
  onSelectDoctor,
}) {
  const { lang, isRTL, t } = useSettings()
  const [sortBy, setSortBy] = useState('nearest')

  const BackArrow = isRTL ? ArrowRight : ArrowLeft
  const displayCity = getCityLabel(selectedCity, lang)

  const sortedDoctors = useMemo(() => {
    const list = [...doctors]
    if (sortBy === 'rating') {
      return list.sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount)
    }
    return list.sort((a, b) => {
      const aInCity = a.area === selectedCity ? 0 : 1
      const bInCity = b.area === selectedCity ? 0 : 1
      if (aInCity !== bInCity) return aInCity - bInCity
      return a.distanceKm - b.distanceKm
    })
  }, [doctors, selectedCity, sortBy])

  const nearestDoctorId = useMemo(() => {
    if (!doctors.length) return null
    const sorted = [...doctors].sort((a, b) => {
      const aInCity = a.area === selectedCity ? 0 : 1
      const bInCity = b.area === selectedCity ? 0 : 1
      if (aInCity !== bInCity) return aInCity - bInCity
      return a.distanceKm - b.distanceKm
    })
    return sorted[0]?.id || null
  }, [doctors, selectedCity])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white px-5 py-3.5 shadow-xs dark:border-slate-800 dark:bg-[#0f1c24]">
        <div className="flex items-center gap-2 text-sm">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 font-bold text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
          >
            <BackArrow className="h-4 w-4" />
            <span>{t('patient', 'specialties')}</span>
          </button>
          <span className="text-slate-300 dark:text-slate-600">/</span>
          <span className="font-extrabold text-[#0d9488] dark:text-[#2dd4bf]">{specialty}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t('patient', 'sortBy')}
          </span>

          <button
            type="button"
            onClick={() => setSortBy('nearest')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer',
              sortBy === 'nearest'
                ? 'bg-[#0d9488] text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            )}
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>{t('patient', 'nearestToMe')}</span>
          </button>

          <button
            type="button"
            onClick={() => setSortBy('rating')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer',
              sortBy === 'rating'
                ? 'bg-[#0d9488] text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            )}
          >
            <Star
              className={cn(
                'h-3.5 w-3.5',
                sortBy === 'rating'
                  ? 'fill-amber-300 text-amber-300'
                  : 'fill-amber-400 text-amber-400'
              )}
            />
            <span>{t('patient', 'highestRated')}</span>
          </button>
        </div>
      </div>

      {sortedDoctors.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {sortedDoctors.map((doctor) => {
            const isNearest = doctor.id === nearestDoctorId

            return (
              <article
                key={doctor.id}
                className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition hover:border-[#5eead4] hover:shadow-md dark:border-slate-800 dark:bg-[#0f1c24] dark:hover:border-[#2dd4bf]/50"
              >
                {isNearest && (
                  <span
                    className={cn(
                      'absolute top-0 end-0 bg-[#0d9488] px-3.5 py-1 text-[11px] font-bold text-white shadow-xs',
                      isRTL ? 'rounded-br-xl' : 'rounded-bl-xl'
                    )}
                  >
                    {t('patient', 'nearestRibbonPrefix')} ({displayCity})
                  </span>
                )}

                <div>
                  <div className={cn('flex items-center gap-4', isNearest && 'pt-4 sm:pt-3')}>
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#ccfbf1] bg-[#f0fdfa] text-[#0d9488] dark:border-[#2dd4bf]/20 dark:bg-[#0d9488]/15 dark:text-[#2dd4bf]">
                      <Stethoscope className="h-7 w-7" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onSelectDoctor(doctor)}
                        className="block max-w-full truncate text-start text-base font-extrabold text-slate-900 transition hover:text-[#0d9488] sm:text-lg dark:text-white dark:hover:text-[#2dd4bf] cursor-pointer"
                      >
                        {doctor.name}
                      </button>
                      <p className="mt-0.5 truncate text-xs font-bold text-[#0d9488] dark:text-[#2dd4bf]">
                        {formatDoctorTitle(doctor.specialty, lang)}
                      </p>

                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 font-bold text-amber-500">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          <span>{doctor.rating}</span>
                          <span className="font-medium text-amber-600/80 dark:text-amber-400/80">
                            ({doctor.reviewsCount} {t('patient', 'reviewsLabel')})
                          </span>
                        </span>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <span className="font-semibold text-slate-600 dark:text-slate-400">
                          {t('patient', 'feeLabel')}{' '}
                          <strong className="font-extrabold text-slate-900 dark:text-white">
                            {doctor.fee} {t('common', 'egp')}
                          </strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-900/70">
                    <p className="flex min-w-0 items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                      <MapPin className="h-4 w-4 shrink-0 text-[#0d9488] dark:text-[#2dd4bf]" />
                      <span className="truncate">
                        {formatClinicAddress(doctor.address, doctor.area, lang)}
                      </span>
                    </p>
                    <span className="shrink-0 whitespace-nowrap rounded-lg bg-[#e6f7f3] px-2.5 py-1 text-[11px] font-extrabold text-[#0f766e] dark:bg-[#0d9488]/20 dark:text-[#5eead4]">
                      {doctor.distanceKm} {t('common', 'km')}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t('patient', 'currentClinicQueue')}{' '}
                    <strong className="font-extrabold text-slate-900 dark:text-white">
                      #{doctor.currentTicket}
                    </strong>
                  </p>

                  <button
                    type="button"
                    onClick={() => onSelectDoctor(doctor)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0d9488] px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-teal-600/20 transition hover:bg-[#0f766e] cursor-pointer"
                  >
                    <Calendar className="h-4 w-4" />
                    <span>{t('patient', 'viewAvailableSlots')}</span>
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#0f1c24]">
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            {t('patient', 'noDoctorsInSpecialty')}
          </p>
        </div>
      )}
    </div>
  )
}
