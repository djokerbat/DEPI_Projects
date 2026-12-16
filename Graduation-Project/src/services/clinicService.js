export const STORE_STORAGE_KEY = 'mediqueue_arch_store_v2'
export const SESSION_STORAGE_KEY = 'mediqueue_arch_session_v2'
export const REALTIME_CHANNEL_NAME = 'mediqueue_realtime_sync'

export const REALTIME_EVENTS = {
  NEW_BOOKING: 'NEW_BOOKING',
  QUEUE_ADVANCED: 'QUEUE_ADVANCED',
  BOOKING_CANCELLED: 'BOOKING_CANCELLED',
  REVIEW_SUBMITTED: 'REVIEW_SUBMITTED',
}

export const ROLE_PERMISSIONS = {
  patient: ['patient:discover', 'patient:book', 'patient:cancel', 'patient:view-queue', 'patient:review'],
  assistant: ['assistant:view-clinic', 'assistant:advance-queue', 'assistant:add-walkin'],
}

export const AREA_COORDINATES = {
  Tanta: { lat: 30.7865, lng: 31.0004 },
  'El-Mahalla El-Kubra': { lat: 30.9706, lng: 31.1669 },
  'Kafr El-Zayat': { lat: 30.8257, lng: 30.8185 },
  Zefta: { lat: 30.7142, lng: 31.2443 },
  'El-Santa': { lat: 30.7478, lng: 31.1322 },
  Samanoud: { lat: 30.9614, lng: 31.2422 },
  Basyoun: { lat: 30.9389, lng: 30.8154 },
  Qutour: { lat: 30.9708, lng: 30.9557 },
}

export function getTodayISODate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function createInitialStore() {
  return {
    users: [],
    doctors: [],
    appointments: [],
  }
}

export function loadStore() {
  try {
    const raw = window.localStorage.getItem(STORE_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed?.users && parsed?.doctors && parsed?.appointments) {
        return parsed
      }
    }
  } catch {
  }
  const seeded = createInitialStore()
  saveStore(seeded)
  return seeded
}

export function saveStore(nextStore) {
  window.localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify(nextStore))
  return nextStore
}

export function loadSession() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveSession(session) {
  if (session) {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
  } else {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
  }
}

function sanitizeUser(user) {
  if (!user) return null
  const { password: _password, ...safeUser } = user
  return safeUser
}

let sharedChannel = null

function getBroadcastChannel() {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
    return null
  }
  if (!sharedChannel) {
    sharedChannel = new BroadcastChannel(REALTIME_CHANNEL_NAME)
  }
  return sharedChannel
}

export function broadcastClinicEvent(type, payload, storeSnapshot) {
  const message = {
    type,
    payload,
    store: storeSnapshot,
    timestamp: Date.now(),
  }

  const channel = getBroadcastChannel()
  if (channel) {
    channel.postMessage(message)
  }
}

export function subscribeToClinicEvents(onEvent) {
  const channel = getBroadcastChannel()

  const handleChannelMessage = (event) => {
    if (!event?.data?.type) return
    onEvent(event.data)
  }

  const handleStorageEvent = (event) => {
    if (event.key !== STORE_STORAGE_KEY || !event.newValue) return
    try {
      const updatedStore = JSON.parse(event.newValue)
      onEvent({
        type: 'STORAGE_SYNC',
        payload: null,
        store: updatedStore,
        timestamp: Date.now(),
      })
    } catch {
    }
  }

  if (channel) {
    channel.addEventListener('message', handleChannelMessage)
  }
  window.addEventListener('storage', handleStorageEvent)

  return () => {
    if (channel) {
      channel.removeEventListener('message', handleChannelMessage)
    }
    window.removeEventListener('storage', handleStorageEvent)
  }
}

export function evaluateProximityAlert(loggedInPatient, updatedDoctors, updatedBookings) {
  if (!loggedInPatient || loggedInPatient.role !== 'patient') {
    return { isNextInLine: false, isCurrentTurn: false, alert: null }
  }

  const activePatientBookings = (updatedBookings || []).filter(
    (b) =>
      b.patientId === loggedInPatient.id &&
      (b.status === 'waiting' || b.status === 'in-progress')
  )

  for (const booking of activePatientBookings) {
    const doctor = (updatedDoctors || []).find((d) => d.id === booking.doctorId)
    if (!doctor) continue

    if (
      booking.status === 'waiting' &&
      doctor.currentTicketNumber === booking.ticketNumber - 1
    ) {
      return {
        isNextInLine: true,
        isCurrentTurn: false,
        alert: {
          type: 'NEXT_IN_LINE',
          isNextInLine: true,
          doctorId: doctor.id,
          doctorName: doctor.name,
          clinicLocation: doctor.location,
          appointmentId: booking.id,
          ticketNumber: booking.ticketNumber,
          currentTicketNumber: doctor.currentTicketNumber,
          timeSlot: booking.timeSlot,
          message: `Heads up! Ticket #${doctor.currentTicketNumber} just entered ${doctor.name}'s clinic. Your ticket (#${booking.ticketNumber}) is next in line!`,
          triggeredAt: Date.now(),
        },
      }
    }

    if (
      booking.status === 'in-progress' ||
      doctor.currentTicketNumber === booking.ticketNumber
    ) {
      return {
        isNextInLine: false,
        isCurrentTurn: true,
        alert: {
          type: 'CURRENT_TURN',
          isNextInLine: false,
          isCurrentTurn: true,
          doctorId: doctor.id,
          doctorName: doctor.name,
          clinicLocation: doctor.location,
          appointmentId: booking.id,
          ticketNumber: booking.ticketNumber,
          currentTicketNumber: doctor.currentTicketNumber,
          timeSlot: booking.timeSlot,
          message: `It's your turn now! Please enter ${doctor.name}'s consultation room (Ticket #${booking.ticketNumber}).`,
          triggeredAt: Date.now(),
        },
      }
    }
  }

  return { isNextInLine: false, isCurrentTurn: false, alert: null }
}

export function checkAccess(user, requiredRole, targetDoctorId = null) {
  if (!user) {
    return { allowed: false, reason: 'Authentication required.' }
  }

  if (requiredRole && user.role !== requiredRole) {
    return {
      allowed: false,
      reason: `Access denied: requires '${requiredRole}' role, but current user is '${user.role}'.`,
    }
  }

  if (requiredRole === 'assistant') {
    if (!user.assignedDoctorId) {
      return { allowed: false, reason: 'Assistant account is not bound to any doctor clinic.' }
    }
    if (targetDoctorId && user.assignedDoctorId !== targetDoctorId) {
      return {
        allowed: false,
        reason: `Access denied: assistant is exclusively bound to clinic '${user.assignedDoctorId}'.`,
      }
    }
  }

  return { allowed: true }
}

export function registerUser(payload, currentStore = loadStore()) {
  const { name, phone, password, role, location, assignedDoctorId } = payload || {}

  if (!name || name.trim().length < 2) {
    throw new Error('Name is required (minimum 2 characters).')
  }
  if (!phone || !/^01[0125]\d{8}$/.test(phone.trim())) {
    throw new Error('A valid 11-digit Egyptian phone number is required.')
  }
  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters.')
  }
  if (role !== 'patient' && role !== 'assistant') {
    throw new Error("Role must be either 'patient' or 'assistant'.")
  }

  const normalizedPhone = phone.trim()
  if (currentStore.users.some((u) => u.phone === normalizedPhone)) {
    throw new Error('An account with this phone number already exists.')
  }

  if (role === 'patient' && (!location || !location.trim())) {
    throw new Error("Patient registration requires a 'location'.")
  }

  if (role === 'assistant') {
    if (!assignedDoctorId) {
      throw new Error("Assistant registration requires an 'assignedDoctorId'.")
    }
    const doctorExists = currentStore.doctors.some((d) => d.id === assignedDoctorId)
    if (!doctorExists) {
      throw new Error(`Assigned doctor '${assignedDoctorId}' does not exist.`)
    }
  }

  const newUser = {
    id: `usr-${role}-${Date.now()}`,
    name: name.trim(),
    phone: normalizedPhone,
    password,
    role,
    ...(role === 'patient' ? { location: location.trim() } : { assignedDoctorId }),
  }

  const nextStore = saveStore({
    ...currentStore,
    users: [...currentStore.users, newUser],
  })

  const session = {
    user: sanitizeUser(newUser),
    permissions: ROLE_PERMISSIONS[role],
    authenticatedAt: Date.now(),
  }
  saveSession(session)

  return { session, store: nextStore }
}

export function loginUser(credentials, currentStore = loadStore()) {
  const { phone, password } = credentials || {}
  const normalizedPhone = (phone || '').trim()

  if (!normalizedPhone || !password) {
    throw new Error('Phone number and password are required.')
  }

  const matched = currentStore.users.find((u) => u.phone === normalizedPhone)
  if (!matched || matched.password !== password) {
    throw new Error('Invalid phone number or password.')
  }

  const session = {
    user: sanitizeUser(matched),
    permissions: ROLE_PERMISSIONS[matched.role] || [],
    authenticatedAt: Date.now(),
  }
  saveSession(session)

  return { session, store: currentStore }
}

export function logoutUser() {
  saveSession(null)
}

function toRadians(deg) {
  return (deg * Math.PI) / 180
}

export function calculateHaversineKm(coordA, coordB) {
  if (!coordA || !coordB) return Number.POSITIVE_INFINITY
  const R = 6371
  const dLat = toRadians(coordB.lat - coordA.lat)
  const dLng = toRadians(coordB.lng - coordA.lng)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(coordA.lat)) *
      Math.cos(toRadians(coordB.lat)) *
      Math.sin(dLng / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Number((R * c).toFixed(2))
}

function resolveLocationCoords(locationOrCoords) {
  if (!locationOrCoords) return null
  if (typeof locationOrCoords === 'object' && typeof locationOrCoords.lat === 'number') {
    return locationOrCoords
  }
  if (typeof locationOrCoords === 'string') {
    const exact = AREA_COORDINATES[locationOrCoords.trim()]
    if (exact) return exact
    const matchedKey = Object.keys(AREA_COORDINATES).find((key) =>
      locationOrCoords.toLowerCase().includes(key.toLowerCase())
    )
    return matchedKey ? AREA_COORDINATES[matchedKey] : null
  }
  return null
}

export function getNearestDoctors(patientLocation, doctorsList = []) {
  const patientCoords = resolveLocationCoords(patientLocation)
  const normalizedPatientArea =
    typeof patientLocation === 'string' ? patientLocation.trim().toLowerCase() : ''

  return [...doctorsList]
    .map((doctor) => {
      const doctorCoords = doctor.coordinates || resolveLocationCoords(doctor.location)
      const isSameArea = Boolean(
        normalizedPatientArea &&
          doctor.location &&
          (doctor.location.toLowerCase() === normalizedPatientArea ||
            normalizedPatientArea.includes(doctor.location.toLowerCase()))
      )

      const distanceKm =
        patientCoords && doctorCoords
          ? calculateHaversineKm(patientCoords, doctorCoords)
          : isSameArea
            ? 0.5
            : 999

      return {
        ...doctor,
        distanceKm,
        isSameArea,
      }
    })
    .sort((a, b) => {
      if (a.isSameArea !== b.isSameArea) return a.isSameArea ? -1 : 1
      return a.distanceKm - b.distanceKm
    })
}

export function filterAndSortDoctors({
  doctorsList = [],
  patientLocation = null,
  specialty = null,
  sortBy = 'nearest',
} = {}) {
  const enriched = getNearestDoctors(patientLocation, doctorsList)

  const filtered =
    specialty && specialty !== 'all'
      ? enriched.filter(
          (doc) => doc.specialty.trim().toLowerCase() === specialty.trim().toLowerCase()
        )
      : enriched

  if (sortBy === 'rating') {
    return [...filtered].sort(
      (a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount
    )
  }

  if (sortBy === 'fee') {
    return [...filtered].sort((a, b) => a.fee - b.fee)
  }

  return filtered
}

function parseTimeToMinutes(hhmm) {
  const match = /^(\d{1,2}):(\d{2})$/.exec((hhmm || '').trim())
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null
  return hours * 60 + minutes
}

function formatMinutesToHHMM(totalMinutes) {
  const h = Math.floor(totalMinutes / 60) % 24
  const m = totalMinutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function generateTimeSlots(doctorId, date, currentStore = loadStore()) {
  const doctor = currentStore.doctors.find((d) => d.id === doctorId)
  if (!doctor) {
    throw new Error(`Doctor '${doctorId}' not found.`)
  }

  const startMins = parseTimeToMinutes(doctor.workingHours?.start)
  const endMins = parseTimeToMinutes(doctor.workingHours?.end)
  if (startMins === null || endMins === null || endMins <= startMins) {
    throw new Error(`Invalid workingHours configured for doctor '${doctorId}'.`)
  }

  const activeBookingsMap = new Map()
  currentStore.appointments
    .filter(
      (apt) => apt.doctorId === doctorId && apt.date === date && apt.status !== 'cancelled'
    )
    .forEach((apt) => {
      activeBookingsMap.set(apt.timeSlot, apt)
    })

  const slots = []
  for (let mins = startMins; mins < endMins; mins += 15) {
    const timeSlot = formatMinutesToHHMM(mins)
    const existing = activeBookingsMap.get(timeSlot) || null
    slots.push({
      timeSlot,
      isBooked: Boolean(existing),
      appointmentId: existing?.id || null,
      ticketNumber: existing?.ticketNumber || null,
    })
  }

  return slots
}

export function createBooking(
  { doctorId, patient, date, timeSlot },
  currentStore = loadStore()
) {
  const guard = checkAccess(patient, 'patient')
  if (!guard.allowed) {
    throw new Error(guard.reason)
  }

  const doctor = currentStore.doctors.find((d) => d.id === doctorId)
  if (!doctor) {
    throw new Error(`Doctor '${doctorId}' not found.`)
  }

  const bookingDate = date || getTodayISODate()
  const slots = generateTimeSlots(doctorId, bookingDate, currentStore)
  const targetSlot = slots.find((s) => s.timeSlot === timeSlot)

  if (!targetSlot) {
    throw new Error(`Time slot '${timeSlot}' is outside ${doctor.name}'s working hours.`)
  }
  if (targetSlot.isBooked) {
    throw new Error(`Time slot '${timeSlot}' is already booked. Please choose another slot.`)
  }

  const doctorDayAppointments = currentStore.appointments.filter(
    (apt) => apt.doctorId === doctorId && apt.date === bookingDate && apt.status !== 'cancelled'
  )

  const maxTicketInDay = doctorDayAppointments.reduce(
    (max, apt) => Math.max(max, apt.ticketNumber),
    doctor.currentTicketNumber || 0
  )
  const nextTicketNumber = maxTicketInDay + 1

  const newAppointment = {
    id: `apt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    doctorId,
    patientId: patient.id,
    patientName: patient.name,
    patientPhone: patient.phone,
    date: bookingDate,
    timeSlot,
    ticketNumber: nextTicketNumber,
    status: 'waiting',
  }

  const nextStore = saveStore({
    ...currentStore,
    appointments: [...currentStore.appointments, newAppointment],
  })

  broadcastClinicEvent(
    REALTIME_EVENTS.NEW_BOOKING,
    { appointment: newAppointment, doctorId },
    nextStore
  )

  return { appointment: newAppointment, store: nextStore }
}

export function cancelBooking(appointmentId, actingUser, currentStore = loadStore()) {
  const guard = checkAccess(actingUser, 'patient')
  if (!guard.allowed) {
    throw new Error(guard.reason)
  }

  const target = currentStore.appointments.find((apt) => apt.id === appointmentId)
  if (!target) {
    throw new Error(`Appointment '${appointmentId}' not found.`)
  }
  if (target.patientId !== actingUser.id) {
    throw new Error('Access denied: you can only cancel your own appointments.')
  }
  if (target.status !== 'waiting') {
    throw new Error(`Cannot cancel an appointment with status '${target.status}'.`)
  }

  const nextAppointments = currentStore.appointments.map((apt) =>
    apt.id === appointmentId ? { ...apt, status: 'cancelled' } : apt
  )

  const nextStore = saveStore({
    ...currentStore,
    appointments: nextAppointments,
  })

  broadcastClinicEvent(
    REALTIME_EVENTS.BOOKING_CANCELLED,
    { appointmentId, doctorId: target.doctorId },
    nextStore
  )

  return { store: nextStore }
}

export function getClinicQueueState(
  doctorId,
  date = getTodayISODate(),
  currentStore = loadStore(),
  actingUser = null
) {
  if (actingUser && actingUser.role === 'assistant') {
    const guard = checkAccess(actingUser, 'assistant', doctorId)
    if (!guard.allowed) {
      throw new Error(guard.reason)
    }
  }

  const doctor = currentStore.doctors.find((d) => d.id === doctorId)
  if (!doctor) {
    throw new Error(`Doctor '${doctorId}' not found.`)
  }

  const clinicAppointments = currentStore.appointments
    .filter(
      (apt) => apt.doctorId === doctorId && apt.date === date && apt.status !== 'cancelled'
    )
    .sort((a, b) => a.ticketNumber - b.ticketNumber)

  const currentPatient =
    clinicAppointments.find(
      (apt) =>
        apt.ticketNumber === doctor.currentTicketNumber && apt.status !== 'completed'
    ) || null

  const nextPatient =
    clinicAppointments.find(
      (apt) =>
        apt.ticketNumber === doctor.currentTicketNumber + 1 && apt.status === 'waiting'
    ) || null

  const waitingQueue = clinicAppointments
    .filter(
      (apt) =>
        apt.status === 'waiting' &&
        (!nextPatient || apt.id !== nextPatient.id)
    )
    .sort((a, b) => a.ticketNumber - b.ticketNumber)

  const completedQueue = clinicAppointments.filter((apt) => apt.status === 'completed')

  return {
    doctor,
    date,
    currentTicketNumber: doctor.currentTicketNumber,
    currentPatient,
    nextPatient,
    waitingQueue,
    completedQueue,
    allAppointments: clinicAppointments,
  }
}

export function advanceToNextPatient(
  doctorId,
  actingUser,
  date = getTodayISODate(),
  currentStore = loadStore()
) {
  const guard = checkAccess(actingUser, 'assistant', doctorId)
  if (!guard.allowed) {
    throw new Error(guard.reason)
  }

  const doctor = currentStore.doctors.find((d) => d.id === doctorId)
  if (!doctor) {
    throw new Error(`Doctor '${doctorId}' not found.`)
  }

  const prevTicketNumber = doctor.currentTicketNumber
  const nextTicketNumber = prevTicketNumber + 1

  const nextDoctors = currentStore.doctors.map((d) =>
    d.id === doctorId ? { ...d, currentTicketNumber: nextTicketNumber } : d
  )

  const nextAppointments = currentStore.appointments.map((apt) => {
    if (apt.doctorId !== doctorId || apt.date !== date || apt.status === 'cancelled') {
      return apt
    }
    if (apt.ticketNumber === prevTicketNumber || apt.status === 'in-progress') {
      return { ...apt, status: 'completed' }
    }
    if (apt.ticketNumber === nextTicketNumber && apt.status === 'waiting') {
      return { ...apt, status: 'in-progress' }
    }
    return apt
  })

  const nextStore = saveStore({
    ...currentStore,
    doctors: nextDoctors,
    appointments: nextAppointments,
  })

  const queueState = getClinicQueueState(doctorId, date, nextStore, actingUser)

  broadcastClinicEvent(
    REALTIME_EVENTS.QUEUE_ADVANCED,
    {
      doctorId,
      previousTicketNumber: prevTicketNumber,
      currentTicketNumber: nextTicketNumber,
      currentPatient: queueState.currentPatient,
      nextPatient: queueState.nextPatient,
    },
    nextStore
  )

  return { queueState, store: nextStore }
}

export function getPatientAppointments(patientId, currentStore = loadStore()) {
  const patientAppointments = currentStore.appointments
    .filter((apt) => apt.patientId === patientId)
    .map((apt) => {
      const doctor = currentStore.doctors.find((d) => d.id === apt.doctorId) || null
      const currentTicketNumber = doctor?.currentTicketNumber ?? 0
      const patientsAhead =
        apt.status === 'waiting'
          ? Math.max(0, apt.ticketNumber - currentTicketNumber)
          : 0

      return {
        ...apt,
        doctor,
        currentTicketNumber,
        patientsAhead,
        estimatedWaitMinutes: patientsAhead * 15,
        canReview: apt.status === 'completed' && typeof apt.rating !== 'number',
      }
    })

  return {
    activeAppointments: patientAppointments
      .filter((apt) => apt.status === 'waiting' || apt.status === 'in-progress')
      .sort((a, b) => a.date.localeCompare(b.date) || a.ticketNumber - b.ticketNumber),
    completedAppointments: patientAppointments
      .filter((apt) => apt.status === 'completed')
      .sort((a, b) => b.date.localeCompare(a.date)),
    cancelledAppointments: patientAppointments
      .filter((apt) => apt.status === 'cancelled')
      .sort((a, b) => b.date.localeCompare(a.date)),
  }
}

export function submitDoctorReview(
  { appointmentId, doctorId, rating, reviewText = '' },
  actingUser,
  currentStore = loadStore()
) {
  const guard = checkAccess(actingUser, 'patient')
  if (!guard.allowed) {
    throw new Error(guard.reason)
  }

  const numericRating = Number(rating)
  if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
    throw new Error('Rating must be a number between 1 and 5.')
  }

  const appointment = currentStore.appointments.find((apt) => apt.id === appointmentId)
  if (!appointment) {
    throw new Error(`Appointment '${appointmentId}' not found.`)
  }
  if (appointment.patientId !== actingUser.id) {
    throw new Error('Access denied: you can only review your own completed visits.')
  }
  if (appointment.doctorId !== doctorId) {
    throw new Error('Appointment does not belong to the specified doctor.')
  }
  if (appointment.status !== 'completed') {
    throw new Error('Only completed visits can be reviewed.')
  }
  if (typeof appointment.rating === 'number') {
    throw new Error('This visit has already been reviewed.')
  }

  const nextAppointments = currentStore.appointments.map((apt) =>
    apt.id === appointmentId
      ? { ...apt, rating: numericRating, review: reviewText.trim() }
      : apt
  )

  const nextDoctors = currentStore.doctors.map((doc) => {
    if (doc.id !== doctorId) return doc
    const nextCount = doc.reviewsCount + 1
    const weightedTotal = doc.rating * doc.reviewsCount + numericRating
    const nextAverage = Number((weightedTotal / nextCount).toFixed(1))
    return {
      ...doc,
      rating: nextAverage,
      reviewsCount: nextCount,
    }
  })

  const nextStore = saveStore({
    ...currentStore,
    doctors: nextDoctors,
    appointments: nextAppointments,
  })

  const updatedDoctor = nextDoctors.find((d) => d.id === doctorId)

  broadcastClinicEvent(
    REALTIME_EVENTS.REVIEW_SUBMITTED,
    { appointmentId, doctorId, rating: numericRating, updatedDoctor },
    nextStore
  )

  return { doctor: updatedDoctor, store: nextStore }
}
