import { ChevronLeft, ChevronRight, MapPin, Star, Stethoscope } from 'lucide-react'
import { useSettings } from '@/hooks/useSettings'
import { formatClinicAddress, formatDoctorTitle } from '@/i18n/translations'

export function DoctorClinicCard({ doctor, onBook }) {
  const { lang, isRTL, t } = useSettings()
  const ForwardChevron = isRTL ? ChevronLeft : ChevronRight

  return (
    <article
      onClick={() => onBook(doctor)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onBook(doctor)
        }
      }}
      className="group flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 text-start shadow-xs transition hover:border-[#5eead4] hover:shadow-md dark:border-slate-800 dark:bg-[#0f1c24] dark:hover:border-[#2dd4bf]/50 cursor-pointer"
    >
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#ccfbf1] bg-[#f0fdfa] text-[#0d9488] dark:border-[#2dd4bf]/20 dark:bg-[#0d9488]/15 dark:text-[#2dd4bf]">
              <Stethoscope className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-extrabold text-slate-900 transition group-hover:text-[#0d9488] dark:text-white dark:group-hover:text-[#2dd4bf]">
                {doctor.name}
              </h3>
              <p className="mt-0.5 truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                {formatDoctorTitle(doctor.specialty, lang)}
              </p>
            </div>
          </div>

          <span className="shrink-0 whitespace-nowrap rounded-full border border-[#ccfbf1] bg-[#f0fdfa] px-2.5 py-1 text-[11px] font-bold text-[#0f766e] dark:border-[#2dd4bf]/20 dark:bg-[#0d9488]/15 dark:text-[#5eead4]">
            {doctor.distanceKm} {t('common', 'km')}
          </span>
        </div>

        <p className="mt-4 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
          <span className="truncate">{formatClinicAddress(doctor.address, doctor.area, lang)}</span>
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-slate-800">
        <div className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-200">
          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          <span>{doctor.rating}</span>
          <span className="font-medium text-slate-400">({doctor.reviewsCount})</span>
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0d9488] transition group-hover:text-[#0f766e] dark:text-[#2dd4bf]">
          <span>{t('patient', 'bookNow')}</span>
          <ForwardChevron className="h-4 w-4" />
        </span>
      </div>
    </article>
  )
}
