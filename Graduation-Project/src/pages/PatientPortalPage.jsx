import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Baby,
  Bone,
  Brain,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Ear,
  Eye,
  Heart,
  HeartHandshake,
  MapPin,
  MessageCircleHeart,
  Scissors,
  Smile,
  Sparkles,
  Stethoscope,
  Wind,
} from 'lucide-react'
import { DoctorBookingView } from '@/components/patient/DoctorBookingView'
import { DoctorClinicCard } from '@/components/patient/DoctorClinicCard'
import { PatientHeroBanner } from '@/components/patient/PatientHeroBanner'
import { PatientNavbar } from '@/components/patient/PatientNavbar'
import { PatientProfileView } from '@/components/patient/PatientProfileView'
import { PatientQueueView } from '@/components/patient/PatientQueueView'
import { SpecialtyDoctorsView } from '@/components/patient/SpecialtyDoctorsView'
import { RESIDENTIAL_AREAS, SPECIALTY_CARDS } from '@/data/mockData'
import { useAuth } from '@/hooks/useAuth'
import { useSettings } from '@/hooks/useSettings'
import { getCityLabel, translateErrorMessage } from '@/i18n/translations'
import { cn } from '@/utils/cn'
import {
  cancelPatientBooking,
  createPatientBooking,
  getAllDoctorsWithStats,
  getPatientActiveBooking,
  getPatientPastVisits,
  QUEUES_STORAGE_KEY,
  REVIEWS_STORAGE_KEY,
  SHIFTS_STORAGE_KEY,
  submitVisitReview,
  USERS_STORAGE_KEY,
  VISITS_STORAGE_KEY,
} from '@/utils/queueStore'

const SPECIALTY_ICONS = {
  stethoscope: Stethoscope,
  heart: Heart,
  baby: Baby,
  bone: Bone,
  sparkles: Sparkles,
  eye: Eye,
  smile: Smile,
  ear: Ear,
  brain: Brain,
  heartHandshake: HeartHandshake,
  scissors: Scissors,
  messageCircleHeart: MessageCircleHeart,
  droplets: Droplets,
  wind: Wind,
}

export function PatientPortalPage() {
  const { user, updateUserArea, logout } = useAuth()
  const { lang, isRTL, t } = useSettings()
  const navigate = useNavigate()

  const ForwardChevron = isRTL ? ChevronLeft : ChevronRight

  const [activeTab, setActiveTab] = useState('book')
  const [selectedCity, setSelectedCity] = useState(
    RESIDENTIAL_AREAS.includes(user?.area) ? user.area : RESIDENTIAL_AREAS[0]
  )
  const [selectedSpecialty, setSelectedSpecialty] = useState(null)
  const [bookingDoctorId, setBookingDoctorId] = useState(null)
  const [bookingError, setBookingError] = useState('')
  const [syncVersion, setSyncVersion] = useState(0)

  const refreshData = useCallback(() => {
    setSyncVersion((v) => v + 1)
  }, [])

  useEffect(() => {
    const handleStorage = (event) => {
      if (
        !event.key ||
        [
          QUEUES_STORAGE_KEY,
          VISITS_STORAGE_KEY,
          REVIEWS_STORAGE_KEY,
          USERS_STORAGE_KEY,
          SHIFTS_STORAGE_KEY,
        ].includes(event.key)
      ) {
        refreshData()
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [refreshData])

  const allDoctors = useMemo(() => {
    void syncVersion
    return getAllDoctorsWithStats()
  }, [syncVersion])

  const activeBooking = useMemo(() => {
    void syncVersion
    return getPatientActiveBooking(user?.phone)
  }, [user?.phone, syncVersion])

  const pastVisits = useMemo(() => {
    void syncVersion
    return getPatientPastVisits(user?.phone)
  }, [user?.phone, syncVersion])

  const bookingDoctor = useMemo(
    () => allDoctors.find((doc) => doc.id === bookingDoctorId) || null,
    [allDoctors, bookingDoctorId]
  )

  const displayedSpecialtyCards = useMemo(() => {
    const baseNames = new Set(SPECIALTY_CARDS.map((c) => c.name))
    const extraSpecialties = Array.from(
      new Set(allDoctors.map((doc) => doc.specialty).filter((s) => s && !baseNames.has(s)))
    ).map((name) => ({
      id: `extra-${name}`,
      name,
      subtitle: t('patient', 'extraSpecialtySubtitle'),
      subtitleAr: t('patient', 'extraSpecialtySubtitle'),
      icon: 'stethoscope',
      accentBg: 'bg-teal-50',
      accentText: 'text-teal-600',
    }))

    return [...SPECIALTY_CARDS, ...extraSpecialties]
  }, [allDoctors, t])

  const suggestedDoctors = useMemo(() => {
    const inCity = allDoctors
      .filter((doc) => doc.area === selectedCity)
      .sort((a, b) => a.distanceKm - b.distanceKm)
    const others = allDoctors
      .filter((doc) => doc.area !== selectedCity)
      .sort((a, b) => a.distanceKm - b.distanceKm)

    return [...inCity, ...others].slice(0, 3)
  }, [allDoctors, selectedCity])

  const filteredDoctors = useMemo(() => {
    if (!selectedSpecialty) return []
    return allDoctors.filter((doc) => doc.specialty === selectedSpecialty)
  }, [allDoctors, selectedSpecialty])

  const handleCityChange = (nextCity) => {
    setSelectedCity(nextCity)
    updateUserArea(nextCity)
  }

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    setBookingError('')
    if (tab === 'book') {
      setBookingDoctorId(null)
      setSelectedSpecialty(null)
    }
    refreshData()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSelectSpecialty = (specialtyName) => {
    setSelectedSpecialty(specialtyName)
    setBookingError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSelectDoctor = (doctor) => {
    setBookingDoctorId(doctor.id)
    setBookingError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleConfirmBooking = ({
    doctor,
    dayKey,
    dayLabel,
    slot,
    notes,
    paymentMethod,
    cardLast4,
  }) => {
    setBookingError('')
    const result = createPatientBooking({
      doctor,
      patient: user,
      dayKey,
      dayLabel,
      slot,
      notes,
      paymentMethod,
      cardLast4,
    })

    if (result?.error) {
      setBookingError(translateErrorMessage(result.error, lang))
      refreshData()
      return
    }

    refreshData()
    setBookingDoctorId(null)
    setSelectedSpecialty(null)
    setActiveTab('queue')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCancelBooking = () => {
    if (!activeBooking) return
    cancelPatientBooking(activeBooking.doctorId, activeBooking.id)
    refreshData()
  }

  const handleSubmitReview = (visitId, review) => {
    submitVisitReview(user?.phone, visitId, review)
    refreshData()
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const displayCity = getCityLabel(selectedCity, lang)

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 transition-colors dark:bg-[#091217] dark:text-slate-100">
      <PatientNavbar
        onTabChange={handleTabChange}
        hasActiveBooking={Boolean(activeBooking)}
      />

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-9">
        {activeTab === 'book' &&
          (bookingDoctor ? (
            <DoctorBookingView
              key={`${bookingDoctor.id}-${syncVersion}`}
              doctor={bookingDoctor}
              bookingError={bookingError}
              onBack={() => {
                setBookingDoctorId(null)
                setBookingError('')
              }}
              onConfirm={handleConfirmBooking}
            />
          ) : selectedSpecialty ? (
            <SpecialtyDoctorsView
              specialty={selectedSpecialty}
              selectedCity={selectedCity}
              doctors={filteredDoctors}
              onBack={() => setSelectedSpecialty(null)}
              onSelectDoctor={handleSelectDoctor}
            />
          ) : (
            <div className="space-y-10">
              <PatientHeroBanner
                userName={user?.name}
                selectedCity={selectedCity}
                onCityChange={handleCityChange}
                activeBooking={activeBooking}
                onTrackBooking={() => handleTabChange('queue')}
              />

              <section className="space-y-4">
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 sm:text-xl dark:text-white">
                    <MapPin className="h-5 w-5 text-[#0d9488] dark:text-[#2dd4bf]" />
                    <span>
                      {t('patient', 'suggestedClinicsPrefix')} ({displayCity})
                    </span>
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t('patient', 'suggestedClinicsSubtitle')}
                  </p>
                </div>

                {suggestedDoctors.length > 0 ? (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                    {suggestedDoctors.map((doctor) => (
                      <DoctorClinicCard
                        key={doctor.id}
                        doctor={doctor}
                        onBook={handleSelectDoctor}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-[#0f1c24]">
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                      {t('patient', 'noDoctorsTitle')}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {t('patient', 'noDoctorsHint')}
                    </p>
                  </div>
                )}
              </section>

              <section className="space-y-4">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl dark:text-white">
                    {t('patient', 'chooseSpecialtyTitle')}
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t('patient', 'chooseSpecialtySubtitle')}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {displayedSpecialtyCards.map((card) => {
                    const Icon = SPECIALTY_ICONS[card.icon] || Stethoscope
                    const count = allDoctors.filter((doc) => doc.specialty === card.name).length
                    const cardSubtitle = lang === 'ar' ? card.subtitleAr || card.subtitle : card.subtitle

                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => handleSelectSpecialty(card.name)}
                        className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 text-start shadow-xs transition hover:border-[#5eead4] hover:shadow-md dark:border-slate-800 dark:bg-[#0f1c24] dark:hover:border-[#2dd4bf]/50 cursor-pointer"
                      >
                        <div className="flex items-start gap-4">
                          <span
                            className={cn(
                              'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl dark:bg-slate-800/90',
                              card.accentBg,
                              card.accentText
                            )}
                          >
                            <Icon className="h-6 w-6" />
                          </span>
                          <div>
                            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                              {card.name}
                            </h3>
                            <p className="mt-0.5 text-xs leading-5 text-slate-500 dark:text-slate-400">
                              {cardSubtitle}
                            </p>
                            <span className="mt-2.5 inline-block rounded-lg bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              {count}{' '}
                              {count === 1
                                ? t('patient', 'doctorAvailableSingular')
                                : t('patient', 'doctorAvailablePlural')}
                            </span>
                          </div>
                        </div>

                        <ForwardChevron className="h-4 w-4 shrink-0 text-slate-400" />
                      </button>
                    )
                  })}
                </div>
              </section>
            </div>
          ))}

        {activeTab === 'queue' && (
          <PatientQueueView
            activeBooking={activeBooking}
            onBookNew={() => handleTabChange('book')}
            onCancelBooking={handleCancelBooking}
          />
        )}

        {activeTab === 'profile' && (
          <PatientProfileView
            user={user}
            selectedCity={selectedCity}
            visits={pastVisits}
            onSubmitReview={handleSubmitReview}
            onBack={() => handleTabChange('book')}
            onLogout={handleLogout}
          />
        )}
      </main>
    </div>
  )
}
