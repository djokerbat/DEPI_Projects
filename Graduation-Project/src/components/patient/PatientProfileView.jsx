import { useState } from 'react'
import { ArrowLeft, ArrowRight, Award, Check, LogOut, MapPin, Phone, Star } from 'lucide-react'
import { useSettings } from '@/hooks/useSettings'
import { formatVisitNote, formatVisitStatus, getCityLabel } from '@/i18n/translations'
import { cn } from '@/utils/cn'

export function PatientProfileView({
  user,
  selectedCity,
  visits,
  onSubmitReview,
  onBack,
  onLogout,
}) {
  const { lang, isRTL, t } = useSettings()
  const BackArrow = isRTL ? ArrowRight : ArrowLeft

  const [ratingVisitId, setRatingVisitId] = useState(null)
  const [draftStars, setDraftStars] = useState(5)
  const [draftComment, setDraftComment] = useState('')

  const initial = (user?.name || 'M').trim().charAt(0).toUpperCase()
  const displayCity = getCityLabel(selectedCity, lang)

  const handleOpenRating = (visitId) => {
    setRatingVisitId(visitId)
    setDraftStars(5)
    setDraftComment('')
  }

  const handleSave = (visitId) => {
    onSubmitReview(visitId, { rating: draftStars, comment: draftComment })
    setRatingVisitId(null)
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {onBack && (
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
          >
            <BackArrow className="h-4 w-4" />
            <span>{t('common', 'backToHome')}</span>
          </button>
        </div>
      )}

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-[#0f1c24]">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0d9488] text-xl font-extrabold text-white shadow-sm">
            {initial}
          </span>
          <div>
            <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl dark:text-white">
              {user?.name || t('common', 'patient')}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-[#0d9488] dark:text-[#2dd4bf]" />
                <span>{user?.phone}</span>
              </span>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="inline-flex items-center gap-1.5 text-[#0f766e] dark:text-[#5eead4]">
                <MapPin className="h-3.5 w-3.5 text-[#0d9488] dark:text-[#2dd4bf]" />
                <span>
                  {displayCity}, {t('common', 'gharbia')}
                </span>
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100 dark:border dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/20 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>{t('settings', 'logout')}</span>
        </button>
      </section>

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
          <Award className="h-5 w-5 text-[#0d9488] dark:text-[#2dd4bf]" />
          <span>{t('patient', 'pastVisitsTitle')}</span>
        </h2>

        {visits.length === 0 ? (
          <div className="rounded-2xl border border-slate-200/90 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#0f1c24]">
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              {t('patient', 'noPastVisits')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {visits.map((visit) => {
              const isEditingRating = ratingVisitId === visit.id

              return (
                <article
                  key={visit.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-[#0f1c24]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {visit.date}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#e6f7f3] px-2.5 py-1 text-[11px] font-bold text-[#0f766e] dark:bg-[#0d9488]/20 dark:text-[#5eead4]">
                        <Check className="h-3 w-3" strokeWidth={3} />
                        <span>{formatVisitStatus(visit.status, lang)}</span>
                      </span>
                    </div>

                    <h3 className="mt-4 text-base font-extrabold text-slate-900 dark:text-white">
                      {visit.doctorName}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {visit.specialty}
                    </p>
                  </div>

                  <div className="mt-5">
                    {visit.rating ? (
                      <div className="rounded-xl border border-[#fde68a] bg-[#fefce8] p-4 dark:border-amber-400/25 dark:bg-amber-500/10">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-700 dark:text-amber-200">
                            {t('patient', 'yourVisitRating')}
                          </span>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={cn(
                                  'h-4 w-4',
                                  star <= visit.rating
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-slate-300 dark:text-slate-600'
                                )}
                              />
                            ))}
                          </div>
                        </div>
                        {visit.comment && (
                          <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">
                            &ldquo;{formatVisitNote(visit.comment, lang)}&rdquo;
                          </p>
                        )}
                      </div>
                    ) : isEditingRating ? (
                      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/70">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            {t('patient', 'selectRating')}
                          </span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setDraftStars(star)}
                                className="p-0.5 cursor-pointer"
                              >
                                <Star
                                  className={cn(
                                    'h-5 w-5 transition',
                                    star <= draftStars
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'text-slate-300 hover:text-amber-300 dark:text-slate-600'
                                  )}
                                />
                              </button>
                            ))}
                          </div>
                        </div>

                        <input
                          type="text"
                          value={draftComment}
                          onChange={(e) => setDraftComment(e.target.value)}
                          placeholder={t('patient', 'reviewPlaceholder')}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#0d9488] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
                        />

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSave(visit.id)}
                            className="flex-1 rounded-lg bg-[#0d9488] py-2 text-xs font-bold text-white transition hover:bg-[#0f766e] cursor-pointer"
                          >
                            {t('patient', 'submitReview')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setRatingVisitId(null)}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
                          >
                            {t('common', 'cancel')}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOpenRating(visit.id)}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0c1424] py-3 text-xs font-bold text-white transition hover:bg-[#16233b] dark:bg-[#0d9488] dark:hover:bg-[#0f766e] cursor-pointer"
                      >
                        <Star className="h-4 w-4 text-amber-400 dark:text-amber-200" />
                        <span>{t('patient', 'rateDoctorBtn')}</span>
                      </button>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
