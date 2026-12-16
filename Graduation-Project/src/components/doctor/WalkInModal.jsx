import { useState } from 'react'
import { FileText, Phone, PlusCircle, User, X } from 'lucide-react'
import { useSettings } from '@/hooks/useSettings'
import { formatSlotDisplay } from '@/i18n/translations'

export function WalkInModal({ isOpen, nextTicketNumber, nextSlot, onClose, onAdd }) {
  const { lang, t } = useSettings()
  const [patientName, setPatientName] = useState('')
  const [phone, setPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    if (patientName.trim().length < 3) {
      setError(t('doctor', 'errPatientName'))
      return
    }
    if (!/^01[0125]\d{8}$/.test(phone.trim())) {
      setError(t('doctor', 'errInvalidPhone'))
      return
    }

    onAdd({
      patientName: patientName.trim(),
      phone: phone.trim(),
      notes: notes.trim() || 'Walk-in consultation',
    })
    setPatientName('')
    setPhone('')
    setNotes('')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-[#0f1c24]">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              {t('doctor', 'walkInTitle')}
            </h2>
            <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              {t('doctor', 'ticketWord')}{' '}
              <strong className="text-[#0d9488] dark:text-[#2dd4bf]">#{nextTicketNumber}</strong> •{' '}
              {t('doctor', 'slotWord')}{' '}
              <strong className="text-slate-700 dark:text-slate-200">
                {formatSlotDisplay(nextSlot, lang)}
              </strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common', 'close')}
            className="rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="walkin-name"
              className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              {t('doctor', 'patientNameLabel')}
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="walkin-name"
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder={t('doctor', 'patientNamePlaceholder')}
                autoFocus
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-4 ps-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0d9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="walkin-phone"
              className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              {t('doctor', 'phoneLabel')}
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="walkin-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t('doctor', 'phonePlaceholder')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-4 ps-10 text-start text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0d9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="walkin-notes"
              className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              {t('doctor', 'visitNotesLabel')}
            </label>
            <div className="relative">
              <FileText className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="walkin-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t('doctor', 'visitNotesPlaceholder')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pe-4 ps-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0d9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#2dd4bf] dark:focus:bg-slate-900"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0d9488] py-3 text-sm font-bold text-white shadow-md shadow-teal-600/20 transition hover:bg-[#0f766e] cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              <span>{t('doctor', 'addToQueueBtn')}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              {t('common', 'cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
