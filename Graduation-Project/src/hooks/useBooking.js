import { useCallback, useMemo } from 'react'
import { useClinic } from '@/hooks/useClinic'
import {
  filterAndSortDoctors as filterAndSortDoctorsService,
  generateTimeSlots as generateTimeSlotsService,
  getNearestDoctors as getNearestDoctorsService,
  getPatientAppointments as getPatientAppointmentsService,
  getTodayISODate,
} from '@/services/clinicService'

export function useBooking() {
  const {
    store,
    doctors,
    currentUser,
    checkAccess,
    createBooking: createBookingAction,
    cancelBooking: cancelBookingAction,
    submitDoctorReview: submitDoctorReviewAction,
    proximityAlert,
    isNextInLine,
    isCurrentTurn,
    dismissProximityAlert,
  } = useClinic()

  const patientAccess = useMemo(() => checkAccess('patient'), [checkAccess])

  const getNearestDoctors = useCallback(
    (patientLocation = currentUser?.location, doctorsList = doctors) =>
      getNearestDoctorsService(patientLocation, doctorsList),
    [currentUser?.location, doctors]
  )

  const filterAndSortDoctors = useCallback(
    ({ specialty = null, sortBy = 'nearest', patientLocation = currentUser?.location } = {}) =>
      filterAndSortDoctorsService({
        doctorsList: doctors,
        patientLocation,
        specialty,
        sortBy,
      }),
    [currentUser?.location, doctors]
  )

  const generateTimeSlots = useCallback(
    (doctorId, date = getTodayISODate()) => generateTimeSlotsService(doctorId, date, store),
    [store]
  )

  const createBooking = useCallback(
    ({ doctorId, date = getTodayISODate(), timeSlot }) => {
      const guard = checkAccess('patient')
      if (!guard.allowed) {
        throw new Error(guard.reason)
      }
      return createBookingAction({ doctorId, date, timeSlot })
    },
    [checkAccess, createBookingAction]
  )

  const cancelBooking = useCallback(
    (appointmentId) => {
      const guard = checkAccess('patient')
      if (!guard.allowed) {
        throw new Error(guard.reason)
      }
      return cancelBookingAction(appointmentId)
    },
    [checkAccess, cancelBookingAction]
  )

  const patientAppointments = useMemo(() => {
    if (!currentUser || currentUser.role !== 'patient') {
      return {
        activeAppointments: [],
        completedAppointments: [],
        cancelledAppointments: [],
      }
    }
    return getPatientAppointmentsService(currentUser.id, store)
  }, [currentUser, store])

  const getPatientAppointments = useCallback(
    (patientId = currentUser?.id) => {
      if (!patientId) {
        return {
          activeAppointments: [],
          completedAppointments: [],
          cancelledAppointments: [],
        }
      }
      return getPatientAppointmentsService(patientId, store)
    },
    [currentUser?.id, store]
  )

  const submitDoctorReview = useCallback(
    ({ appointmentId, doctorId, rating, reviewText }) => {
      const guard = checkAccess('patient')
      if (!guard.allowed) {
        throw new Error(guard.reason)
      }
      return submitDoctorReviewAction({ appointmentId, doctorId, rating, reviewText })
    },
    [checkAccess, submitDoctorReviewAction]
  )

  return {
    hasPatientAccess: patientAccess.allowed,
    accessError: patientAccess.reason || null,

    doctors,
    getNearestDoctors,
    filterAndSortDoctors,

    generateTimeSlots,
    createBooking,
    cancelBooking,

    activeAppointments: patientAppointments.activeAppointments,
    completedAppointments: patientAppointments.completedAppointments,
    cancelledAppointments: patientAppointments.cancelledAppointments,
    getPatientAppointments,
    submitDoctorReview,

    proximityAlert,
    isNextInLine,
    isCurrentTurn,
    dismissProximityAlert,
  }
}
