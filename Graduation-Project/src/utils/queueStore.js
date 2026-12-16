import { RESIDENTIAL_AREAS } from '@/data/mockData'

export const USERS_STORAGE_KEY = 'mediqueue_users_v3'
export const CURRENT_USER_KEY = 'mediqueue_current_user_v3'
export const QUEUES_STORAGE_KEY = 'mediqueue_queues_v3'
export const VISITS_STORAGE_KEY = 'mediqueue_visits_v3'
export const REVIEWS_STORAGE_KEY = 'mediqueue_reviews_v3'
export const SHIFTS_STORAGE_KEY = 'mediqueue_shifts_v3'

function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeJSON(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value))
}

function broadcastEvent(type, payload) {
  if (typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined') {
    const channel = new BroadcastChannel('mediqueue_realtime_sync')
    channel.postMessage({ type, payload, timestamp: Date.now() })
    channel.close()
  }
}

export function getDateKeyByOffset(offsetDays = 0) {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function getTodayKey() {
  return getDateKeyByOffset(0)
}

export function formatDateKeyLabel(dayKey, lang = 'en') {
  const todayKey = getDateKeyByOffset(0)
  const tomorrowKey = getDateKeyByOffset(1)
  const [y, m, d] = (dayKey || todayKey).split('-').map(Number)
  const date = new Date(y, (m || 1) - 1, d || 1)
  const locale = lang === 'ar' ? 'ar-EG' : 'en-US'
  const monthDay = date.toLocaleDateString(locale, { month: 'short', day: 'numeric' })
  const weekday = date.toLocaleDateString(locale, { weekday: 'short' })

  if (dayKey === todayKey) return `${lang === 'ar' ? 'اليوم' : 'Today'} - ${monthDay}`
  if (dayKey === tomorrowKey) return `${lang === 'ar' ? 'غداً' : 'Tomorrow'} - ${monthDay}`
  return `${weekday} - ${monthDay}`
}

export function format24To12(time24) {
  const match = /^(\d{1,2}):(\d{2})$/.exec((time24 || '').trim())
  if (!match) return '04:00 PM'
  let hours = Number(match[1])
  const minutes = Number(match[2])
  const period = hours >= 12 ? 'PM' : 'AM'
  hours = hours % 12 || 12
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`
}

export function generateSlotsFromHours(workFrom = '16:00', workTo = '19:00', slotDuration = 15) {
  const startMatch = /^(\d{1,2}):(\d{2})$/.exec(workFrom || '')
  const endMatch = /^(\d{1,2}):(\d{2})$/.exec(workTo || '')
  const step = [10, 15, 20, 30].includes(Number(slotDuration)) ? Number(slotDuration) : 15

  let startMins = startMatch ? Number(startMatch[1]) * 60 + Number(startMatch[2]) : 16 * 60
  let endMins = endMatch ? Number(endMatch[1]) * 60 + Number(endMatch[2]) : 19 * 60

  if (endMins <= startMins) {
    startMins = 16 * 60
    endMins = 19 * 60
  }

  const slots = []
  for (let mins = startMins; mins < endMins && slots.length < 24; mins += step) {
    const h = Math.floor(mins / 60) % 24
    const m = mins % 60
    const period = h >= 12 ? 'PM' : 'AM'
    const h12 = h % 12 || 12
    slots.push(`${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`)
  }

  return slots.length >= 2
    ? slots
    : [
        '04:00 PM',
        '04:15 PM',
        '04:30 PM',
        '04:45 PM',
        '05:00 PM',
        '05:15 PM',
        '05:30 PM',
        '05:45 PM',
      ]
}

export function computeNextSlot(lastSlot, slotDuration = 15) {
  const step = [10, 15, 20, 30].includes(Number(slotDuration)) ? Number(slotDuration) : 15
  const match = /^(\d{2}):(\d{2})\s(AM|PM)$/i.exec(lastSlot || '')
  if (!match) return '04:00 PM'
  let hours = Number(match[1])
  let minutes = Number(match[2])
  let period = match[3].toUpperCase()

  minutes += step
  while (minutes >= 60) {
    minutes -= 60
    hours += 1
    if (hours === 12) {
      period = period === 'AM' ? 'PM' : 'AM'
    } else if (hours > 12) {
      hours = 1
    }
  }

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`
}

export function getAllQueuesMap() {
  const stored = readJSON(QUEUES_STORAGE_KEY, null)
  if (stored && typeof stored === 'object') {
    return stored
  }
  return {}
}

export function getDoctorQueue(doctorId) {
  const map = getAllQueuesMap()
  return map[doctorId] || []
}

export function getDoctorQueueForDate(doctorId, dayKey = getTodayKey()) {
  return getDoctorQueue(doctorId)
    .filter((item) => (item.dayKey || getTodayKey()) === dayKey)
    .sort((a, b) => a.ticketNumber - b.ticketNumber)
}

export function saveDoctorQueue(doctorId, queue) {
  const map = getAllQueuesMap()
  const next = { ...map, [doctorId]: queue }
  writeJSON(QUEUES_STORAGE_KEY, next)
  return next
}

export function getAllReviewsMap() {
  return readJSON(REVIEWS_STORAGE_KEY, {})
}

function getShiftKey(doctorId, dayKey) {
  return `${doctorId}::${dayKey}`
}

export function getDoctorShiftState(doctorId, dayKey = getTodayKey()) {
  const map = readJSON(SHIFTS_STORAGE_KEY, {})
  const key = getShiftKey(doctorId, dayKey)
  if (map[key]) return map[key]

  const todayKey = getTodayKey()
  return {
    dayKey,
    status: dayKey > todayKey ? 'scheduled' : 'open',
    startedAt: dayKey <= todayKey ? new Date().toISOString() : null,
    closedAt: null,
    summary: null,
  }
}

export function closeDoctorDailyShift(doctorId, dayKey = getTodayKey(), doctorFee = 250) {
  const allEntries = getDoctorQueue(doctorId)
  const dayEntries = allEntries.filter((item) => (item.dayKey || getTodayKey()) === dayKey)
  const otherDaysEntries = allEntries.filter((item) => (item.dayKey || getTodayKey()) !== dayKey)

  const allDoctors = getAllDoctorsWithStats()
  const doctor = allDoctors.find((d) => d.id === doctorId)

  const finalizedDayEntries = dayEntries.map((item) => {
    if (item.status === 'in_progress') {
      addCompletedVisitForPatient(item.phone, {
        id: `visit-${item.id}`,
        doctorId,
        doctorName: doctor?.name || 'Clinic Doctor',
        specialty: doctor?.specialty || '',
        date: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        status: 'Completed',
        rating: null,
        comment: '',
      })
      return { ...item, status: 'completed' }
    }
    return item
  })

  const completedForDay = finalizedDayEntries.filter((item) => item.status === 'completed')
  const cancelledWaitingCount = finalizedDayEntries.filter(
    (item) => item.status === 'waiting'
  ).length

  saveDoctorQueue(doctorId, [...otherDaysEntries, ...completedForDay])

  const totalRevenue = completedForDay.reduce(
    (sum, item) => sum + (Number(item.fee) || Number(doctorFee) || 250),
    0
  )

  const prevShift = getDoctorShiftState(doctorId, dayKey)
  const closedState = {
    ...prevShift,
    dayKey,
    status: 'closed',
    closedAt: new Date().toISOString(),
    summary: {
      completedCount: completedForDay.length,
      cancelledWaitingCount,
      totalRevenue,
    },
  }

  const shiftsMap = readJSON(SHIFTS_STORAGE_KEY, {})
  shiftsMap[getShiftKey(doctorId, dayKey)] = closedState
  writeJSON(SHIFTS_STORAGE_KEY, shiftsMap)

  broadcastEvent('SHIFT_CLOSED', { doctorId, dayKey, shift: closedState })

  return { shiftState: closedState, updatedDayQueue: completedForDay }
}

export function startDoctorShiftForDate(doctorId, dayKey = getTodayKey()) {
  const allEntries = getDoctorQueue(doctorId)
  const prevShift = getDoctorShiftState(doctorId, dayKey)
  const otherDaysEntries = allEntries.filter((item) => (item.dayKey || getTodayKey()) !== dayKey)
  let dayEntries = allEntries
    .filter((item) => (item.dayKey || getTodayKey()) === dayKey)
    .sort((a, b) => a.ticketNumber - b.ticketNumber)

  if (prevShift.status === 'closed') {
    dayEntries = []
  } else {
    const hasInProgress = dayEntries.some((item) => item.status === 'in_progress')
    if (!hasInProgress) {
      const firstWaitingIndex = dayEntries.findIndex((item) => item.status === 'waiting')
      if (firstWaitingIndex >= 0) {
        dayEntries = dayEntries.map((item, idx) =>
          idx === firstWaitingIndex ? { ...item, status: 'in_progress' } : item
        )
      }
    }
  }

  saveDoctorQueue(doctorId, [...otherDaysEntries, ...dayEntries])

  const openShift = {
    dayKey,
    status: 'open',
    startedAt: new Date().toISOString(),
    closedAt: null,
    summary: null,
  }

  const shiftsMap = readJSON(SHIFTS_STORAGE_KEY, {})
  shiftsMap[getShiftKey(doctorId, dayKey)] = openShift
  writeJSON(SHIFTS_STORAGE_KEY, shiftsMap)

  broadcastEvent('SHIFT_STARTED', { doctorId, dayKey, shift: openShift })

  return { shiftState: openShift, updatedDayQueue: dayEntries }
}

export function getAllDoctorsWithStats() {
  const users = readJSON(USERS_STORAGE_KEY, [])
  const reviewsMap = getAllReviewsMap()
  const todayKey = getTodayKey()

  return users
    .filter((u) => u.role === 'assistant' && u.specialty)
    .map((u, idx) => {
      const doctorId = u.doctorId || u.id
      const todayQueue = getDoctorQueueForDate(doctorId, todayKey)
      const currentInProgress = todayQueue.find((item) => item.status === 'in_progress')
      const waitingFirst = todayQueue.find((item) => item.status === 'waiting')
      const liveCurrentTicket =
        currentInProgress?.ticketNumber ||
        (waitingFirst ? Math.max(0, waitingFirst.ticketNumber - 1) : 0)

      const addedReviews = reviewsMap[doctorId] || []
      const totalReviews = addedReviews.length
      const computedRating =
        totalReviews > 0
          ? Number(
              (addedReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1)
            )
          : 5.0

      return {
        id: doctorId,
        name: u.name.startsWith('Dr.') ? u.name : `Dr. ${u.name}`,
        title: `${u.specialty} Specialist`,
        specialty: u.specialty,
        label: `${u.name} — (${u.specialty})`,
        area: u.area || RESIDENTIAL_AREAS[0],
        address: u.clinicAddress ? `${u.area} - ${u.clinicAddress}` : `${u.area} - Clinic`,
        distanceKm: Number((0.8 + idx * 0.4).toFixed(1)),
        rating: computedRating,
        reviewsCount: totalReviews,
        fee: Number(u.fee) || 250,
        workFrom: u.workFrom || '16:00',
        workTo: u.workTo || '21:00',
        slotDuration: [10, 15, 20, 30].includes(Number(u.slotDuration))
          ? Number(u.slotDuration)
          : 15,
        onlineBookingEnabled: u.onlineBookingEnabled !== false,
        shiftStatus: getDoctorShiftState(doctorId, todayKey).status,
        currentTicket: liveCurrentTicket,
      }
    })
}

export function getBookedSlotsForDoctorDay(doctorId, dayKey) {
  return getDoctorQueueForDate(doctorId, dayKey)
    .filter((item) => item.status !== 'cancelled')
    .map((item) => item.slot)
}

export function getPatientActiveBooking(patientPhone) {
  if (!patientPhone) return null
  const queuesMap = getAllQueuesMap()
  const allDoctors = getAllDoctorsWithStats()

  for (const [doctorId, queue] of Object.entries(queuesMap)) {
    const activeEntry = queue.find(
      (item) =>
        item.phone === patientPhone &&
        (item.status === 'waiting' || item.status === 'in_progress')
    )
    if (activeEntry) {
      const entryDayKey = activeEntry.dayKey || getTodayKey()
      const sameDayQueue = queue
        .filter((item) => (item.dayKey || getTodayKey()) === entryDayKey)
        .sort((a, b) => a.ticketNumber - b.ticketNumber)

      const doctor = allDoctors.find((d) => d.id === doctorId)
      const currentInProgress = sameDayQueue.find((item) => item.status === 'in_progress')
      const waitingList = sameDayQueue.filter((item) => item.status === 'waiting')

      let patientsAhead = 0
      if (activeEntry.status === 'in_progress') {
        patientsAhead = 0
      } else {
        const waitingPos = waitingList.findIndex((item) => item.id === activeEntry.id)
        patientsAhead = waitingPos >= 0 ? waitingPos + (currentInProgress ? 1 : 0) : 1
      }

      return {
        ...activeEntry,
        doctorId,
        doctorName: doctor?.name || 'Clinic Doctor',
        title: doctor?.title || '',
        specialty: doctor?.specialty || '',
        address: doctor?.address || '',
        currentTicket: currentInProgress?.ticketNumber || 0,
        patientsAhead,
        shiftStatus: getDoctorShiftState(doctorId, entryDayKey).status,
      }
    }
  }
  return null
}

export function createPatientBooking({
  doctor,
  patient,
  dayKey,
  dayLabel,
  slot,
  notes,
  paymentMethod = 'visa',
  cardLast4 = '',
}) {
  const targetDayKey = dayKey || getTodayKey()
  const dayQueue = getDoctorQueueForDate(doctor.id, targetDayKey)

  const shiftState = getDoctorShiftState(doctor.id, targetDayKey)
  if (shiftState.status === 'closed') {
    return { error: 'This clinic shift is already closed for the selected day.' }
  }

  const slotTaken = dayQueue.some((item) => item.slot === slot && item.status !== 'cancelled')
  if (slotTaken) {
    return { error: 'This time slot was just booked. Please select another slot.' }
  }

  const allQueues = getAllQueuesMap()
  for (const [docId, docQueue] of Object.entries(allQueues)) {
    const cleaned = docQueue.filter(
      (item) => !(item.phone === patient.phone && item.status === 'waiting')
    )
    if (cleaned.length !== docQueue.length) {
      allQueues[docId] = cleaned
    }
  }

  const doctorAllEntries = allQueues[doctor.id] || []
  const sameDayEntries = doctorAllEntries.filter(
    (item) => (item.dayKey || getTodayKey()) === targetDayKey
  )
  const currentInProgress = sameDayEntries.find((item) => item.status === 'in_progress')
  const maxTicketForDay = sameDayEntries.reduce((max, item) => Math.max(max, item.ticketNumber), 0)
  const nextTicket = maxTicketForDay + 1
  const bookingCode = `MQ-${Math.floor(1000 + Math.random() * 9000)}`

  const shouldStartImmediately = shiftState.status === 'open' && !currentInProgress

  const newEntry = {
    id: `q-${Date.now()}`,
    bookingCode,
    doctorId: doctor.id,
    ticketNumber: nextTicket,
    patientName: patient.name,
    phone: patient.phone,
    dayKey: targetDayKey,
    dayLabel: dayLabel || formatDateKeyLabel(targetDayKey),
    slot,
    notes: notes || 'Online appointment',
    status: shouldStartImmediately ? 'in_progress' : 'waiting',
    paymentMethod,
    paymentStatus: paymentMethod === 'visa' ? 'paid' : 'pending',
    cardLast4: paymentMethod === 'visa' ? cardLast4 : '',
    fee: doctor.fee || 250,
  }

  allQueues[doctor.id] = [...doctorAllEntries, newEntry]
  writeJSON(QUEUES_STORAGE_KEY, allQueues)
  broadcastEvent('NEW_BOOKING', { doctorId: doctor.id, dayKey: targetDayKey, entry: newEntry })

  return { booking: getPatientActiveBooking(patient.phone) }
}

export function cancelPatientBooking(doctorId, entryId) {
  const queue = getDoctorQueue(doctorId)
  const updated = queue.filter((item) => item.id !== entryId)
  saveDoctorQueue(doctorId, updated)
  broadcastEvent('BOOKING_CANCELLED', { doctorId, entryId })
  return updated
}

export function admitNextPatient(doctorId, dayKey = getTodayKey()) {
  const allEntries = getDoctorQueue(doctorId)
  const dayQueue = allEntries
    .filter((item) => (item.dayKey || getTodayKey()) === dayKey)
    .sort((a, b) => a.ticketNumber - b.ticketNumber)

  const currentPatient = dayQueue.find((item) => item.status === 'in_progress') || null
  const waitingPatients = dayQueue.filter((item) => item.status === 'waiting')
  const nextPatient = waitingPatients[0] || null
  const followingPatient = waitingPatients[1] || null

  if (!currentPatient && !nextPatient) {
    return {
      updatedDayQueue: dayQueue,
      completedPatient: null,
      admittedPatient: null,
      followingPatient: null,
    }
  }

  const updatedAll = allEntries.map((item) => {
    if ((item.dayKey || getTodayKey()) !== dayKey) return item
    if (currentPatient && item.id === currentPatient.id) {
      return { ...item, status: 'completed' }
    }
    if (nextPatient && item.id === nextPatient.id) {
      return { ...item, status: 'in_progress' }
    }
    return item
  })

  saveDoctorQueue(doctorId, updatedAll)
  broadcastEvent('QUEUE_ADVANCED', { doctorId, dayKey })

  if (currentPatient) {
    const allDoctors = getAllDoctorsWithStats()
    const doctor = allDoctors.find((d) => d.id === doctorId)
    addCompletedVisitForPatient(currentPatient.phone, {
      id: `visit-${currentPatient.id}`,
      doctorId,
      doctorName: doctor?.name || 'Clinic Doctor',
      specialty: doctor?.specialty || '',
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      status: 'Completed',
      rating: null,
      comment: '',
    })
  }

  const updatedDayQueue = updatedAll
    .filter((item) => (item.dayKey || getTodayKey()) === dayKey)
    .sort((a, b) => a.ticketNumber - b.ticketNumber)

  return {
    updatedDayQueue,
    completedPatient: currentPatient,
    admittedPatient: nextPatient,
    followingPatient,
  }
}

export function addWalkInPatient(
  doctorId,
  { patientName, phone, notes, dayKey = getTodayKey(), defaultStartTime, slotDuration = 15 }
) {
  const allEntries = getDoctorQueue(doctorId)
  const dayQueue = allEntries
    .filter((item) => (item.dayKey || getTodayKey()) === dayKey)
    .sort((a, b) => a.ticketNumber - b.ticketNumber)

  const currentPatient = dayQueue.find((item) => item.status === 'in_progress')
  const lastEntry = dayQueue[dayQueue.length - 1]
  const nextTicket = (lastEntry?.ticketNumber || 0) + 1
  const nextSlot = lastEntry
    ? computeNextSlot(lastEntry.slot, slotDuration)
    : format24To12(defaultStartTime || '16:00')

  const shiftState = getDoctorShiftState(doctorId, dayKey)
  const shouldStartImmediately = shiftState.status === 'open' && !currentPatient

  const newItem = {
    id: `q-${Date.now()}`,
    bookingCode: `MQ-${Math.floor(1000 + Math.random() * 9000)}`,
    doctorId,
    ticketNumber: nextTicket,
    patientName,
    phone,
    dayKey,
    dayLabel: formatDateKeyLabel(dayKey),
    slot: nextSlot,
    notes: notes || 'Walk-in consultation',
    status: shouldStartImmediately ? 'in_progress' : 'waiting',
    paymentMethod: 'cash',
    paymentStatus: 'pending',
  }

  saveDoctorQueue(doctorId, [...allEntries, newItem])
  broadcastEvent('NEW_BOOKING', { doctorId, dayKey, entry: newItem })

  return {
    updatedDayQueue: [...dayQueue, newItem],
    newItem,
  }
}

export function getPatientPastVisits(patientPhone) {
  if (!patientPhone) return []
  const visitsMap = readJSON(VISITS_STORAGE_KEY, {})
  return visitsMap[patientPhone] || []
}

function addCompletedVisitForPatient(patientPhone, visit) {
  if (!patientPhone) return
  const visitsMap = readJSON(VISITS_STORAGE_KEY, {})
  const existing = visitsMap[patientPhone] || []
  if (existing.some((item) => item.id === visit.id)) return
  visitsMap[patientPhone] = [visit, ...existing]
  writeJSON(VISITS_STORAGE_KEY, visitsMap)
}

export function submitVisitReview(patientPhone, visitId, { rating, comment }) {
  const visitsMap = readJSON(VISITS_STORAGE_KEY, {})
  const currentList = getPatientPastVisits(patientPhone)
  let reviewedDoctorId = null

  const updatedList = currentList.map((visit) => {
    if (visit.id === visitId) {
      reviewedDoctorId = visit.doctorId
      return {
        ...visit,
        rating,
        comment: comment.trim() || 'Great visit and well-organized clinic queue.',
      }
    }
    return visit
  })

  visitsMap[patientPhone] = updatedList
  writeJSON(VISITS_STORAGE_KEY, visitsMap)

  if (reviewedDoctorId) {
    const reviewsMap = getAllReviewsMap()
    const doctorReviews = reviewsMap[reviewedDoctorId] || []
    reviewsMap[reviewedDoctorId] = [
      ...doctorReviews,
      { id: `rev-${Date.now()}`, rating, comment, patientPhone },
    ]
    writeJSON(REVIEWS_STORAGE_KEY, reviewsMap)
  }

  return updatedList
}

export function syncPatientContactInQueues(oldPhone, newPhone, newName) {
  if (!oldPhone) return
  const allQueues = getAllQueuesMap()
  let changed = false

  for (const [docId, queue] of Object.entries(allQueues)) {
    const nextQueue = queue.map((item) => {
      if (item.phone === oldPhone) {
        changed = true
        return {
          ...item,
          phone: newPhone || item.phone,
          patientName: newName || item.patientName,
        }
      }
      return item
    })
    allQueues[docId] = nextQueue
  }

  if (changed) {
    writeJSON(QUEUES_STORAGE_KEY, allQueues)
  }

  if (newPhone && newPhone !== oldPhone) {
    const visitsMap = readJSON(VISITS_STORAGE_KEY, {})
    if (visitsMap[oldPhone]) {
      visitsMap[newPhone] = visitsMap[oldPhone]
      delete visitsMap[oldPhone]
      writeJSON(VISITS_STORAGE_KEY, visitsMap)
    }
  }
}

export function cleanupUserBookingsOnDelete(user) {
  if (!user) return
  const allQueues = getAllQueuesMap()
  let mutated = false

  if (user.role === 'assistant') {
    const targetDocId = user.doctorId || user.id
    if (allQueues[targetDocId]) {
      delete allQueues[targetDocId]
      mutated = true
    }
  } else if (user.phone) {
    for (const [docId, queue] of Object.entries(allQueues)) {
      const cleaned = queue.filter(
        (item) => !(item.phone === user.phone && item.status === 'waiting')
      )
      if (cleaned.length !== queue.length) {
        allQueues[docId] = cleaned
        mutated = true
      }
    }
  }

  if (mutated) {
    writeJSON(QUEUES_STORAGE_KEY, allQueues)
  }

  broadcastEvent('ACCOUNT_DELETED_QUEUE_CLEANUP', { userId: user.id, role: user.role })
}
