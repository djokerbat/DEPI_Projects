import { useCallback, useEffect, useMemo, useState } from 'react'
import { ClinicContext } from '@/context/clinicContext'
import {
  advanceToNextPatient as advanceToNextPatientService,
  cancelBooking as cancelBookingService,
  checkAccess as checkAccessGuard,
  createBooking as createBookingService,
  evaluateProximityAlert,
  loadSession,
  loadStore,
  loginUser as loginUserService,
  logoutUser as logoutUserService,
  registerUser as registerUserService,
  submitDoctorReview as submitDoctorReviewService,
  subscribeToClinicEvents,
} from '@/services/clinicService'

export function ClinicProvider({ children }) {
  const [store, setStore] = useState(() => loadStore())
  const [session, setSession] = useState(() => loadSession())
  const [lastRealtimeEvent, setLastRealtimeEvent] = useState(null)
  const [dismissedAlertKey, setDismissedAlertKey] = useState(null)

  const currentUser = session?.user || null
  const permissions = useMemo(() => session?.permissions || [], [session])

  useEffect(() => {
    const unsubscribe = subscribeToClinicEvents((event) => {
      if (event.store) {
        setStore(event.store)
      } else {
        setStore(loadStore())
      }
      setLastRealtimeEvent(event)
    })

    return unsubscribe
  }, [])

  const proximityState = useMemo(
    () => evaluateProximityAlert(currentUser, store.doctors, store.appointments),
    [currentUser, store.doctors, store.appointments]
  )

  const activeAlertKey = proximityState.alert
    ? `${proximityState.alert.appointmentId}:${proximityState.alert.type}:${proximityState.alert.currentTicketNumber}`
    : null

  const proximityAlert =
    proximityState.alert && activeAlertKey !== dismissedAlertKey
      ? proximityState.alert
      : null

  const dismissProximityAlert = useCallback(() => {
    if (activeAlertKey) {
      setDismissedAlertKey(activeAlertKey)
    }
  }, [activeAlertKey])

  const checkAccess = useCallback(
    (requiredRole, targetDoctorId = null) =>
      checkAccessGuard(currentUser, requiredRole, targetDoctorId),
    [currentUser]
  )

  const registerUser = useCallback(
    (payload) => {
      const { session: nextSession, store: nextStore } = registerUserService(payload, store)
      setStore(nextStore)
      setSession(nextSession)
      setDismissedAlertKey(null)
      return nextSession
    },
    [store]
  )

  const loginUser = useCallback(
    (credentials) => {
      const { session: nextSession } = loginUserService(credentials, store)
      setSession(nextSession)
      setDismissedAlertKey(null)
      return nextSession
    },
    [store]
  )

  const logoutUser = useCallback(() => {
    logoutUserService()
    setSession(null)
    setDismissedAlertKey(null)
  }, [])

  const createBooking = useCallback(
    ({ doctorId, date, timeSlot }) => {
      const { appointment, store: nextStore } = createBookingService(
        { doctorId, patient: currentUser, date, timeSlot },
        store
      )
      setStore(nextStore)
      return appointment
    },
    [currentUser, store]
  )

  const cancelBooking = useCallback(
    (appointmentId) => {
      const { store: nextStore } = cancelBookingService(appointmentId, currentUser, store)
      setStore(nextStore)
    },
    [currentUser, store]
  )

  const submitDoctorReview = useCallback(
    ({ appointmentId, doctorId, rating, reviewText }) => {
      const { doctor, store: nextStore } = submitDoctorReviewService(
        { appointmentId, doctorId, rating, reviewText },
        currentUser,
        store
      )
      setStore(nextStore)
      return doctor
    },
    [currentUser, store]
  )

  const advanceToNextPatient = useCallback(
    (doctorId, date) => {
      const targetId = doctorId || currentUser?.assignedDoctorId
      const { queueState, store: nextStore } = advanceToNextPatientService(
        targetId,
        currentUser,
        date,
        store
      )
      setStore(nextStore)
      return queueState
    },
    [currentUser, store]
  )

  const refreshStore = useCallback(() => {
    setStore(loadStore())
  }, [])

  const value = useMemo(
    () => ({
      store,
      users: store.users,
      doctors: store.doctors,
      appointments: store.appointments,

      session,
      currentUser,
      permissions,
      isAuthenticated: Boolean(currentUser),
      checkAccess,
      registerUser,
      loginUser,
      logoutUser,

      createBooking,
      cancelBooking,
      advanceToNextPatient,
      submitDoctorReview,
      refreshStore,

      lastRealtimeEvent,
      proximityAlert,
      isNextInLine: Boolean(proximityAlert?.isNextInLine),
      isCurrentTurn: Boolean(proximityAlert?.isCurrentTurn),
      dismissProximityAlert,
    }),
    [
      store,
      session,
      currentUser,
      permissions,
      checkAccess,
      registerUser,
      loginUser,
      logoutUser,
      createBooking,
      cancelBooking,
      advanceToNextPatient,
      submitDoctorReview,
      refreshStore,
      lastRealtimeEvent,
      proximityAlert,
      dismissProximityAlert,
    ]
  )

  return <ClinicContext.Provider value={value}>{children}</ClinicContext.Provider>
}
