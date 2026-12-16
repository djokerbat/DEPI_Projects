import { useCallback, useMemo } from 'react'
import { useClinic } from '@/hooks/useClinic'
import {
  getClinicQueueState as getClinicQueueStateService,
  getTodayISODate,
} from '@/services/clinicService'

export function useQueue(doctorIdOverride = null, date = getTodayISODate()) {
  const {
    store,
    currentUser,
    checkAccess,
    advanceToNextPatient: advanceToNextPatientAction,
    lastRealtimeEvent,
  } = useClinic()

  const targetDoctorId = doctorIdOverride || currentUser?.assignedDoctorId || null

  const assistantAccess = useMemo(
    () => checkAccess('assistant', targetDoctorId),
    [checkAccess, targetDoctorId]
  )

  const queueState = useMemo(() => {
    if (!assistantAccess.allowed || !targetDoctorId) {
      return {
        doctor: null,
        date,
        currentTicketNumber: 0,
        currentPatient: null,
        nextPatient: null,
        waitingQueue: [],
        completedQueue: [],
        allAppointments: [],
      }
    }
    return getClinicQueueStateService(targetDoctorId, date, store, currentUser)
  }, [assistantAccess.allowed, targetDoctorId, date, store, currentUser])

  const getClinicQueueState = useCallback(
    (doctorId = targetDoctorId, targetDate = date) => {
      const guard = checkAccess('assistant', doctorId)
      if (!guard.allowed) {
        throw new Error(guard.reason)
      }
      return getClinicQueueStateService(doctorId, targetDate, store, currentUser)
    },
    [checkAccess, currentUser, date, store, targetDoctorId]
  )

  const advanceToNextPatient = useCallback(
    (doctorId = targetDoctorId, targetDate = date) => {
      const guard = checkAccess('assistant', doctorId)
      if (!guard.allowed) {
        throw new Error(guard.reason)
      }
      return advanceToNextPatientAction(doctorId, targetDate)
    },
    [advanceToNextPatientAction, checkAccess, date, targetDoctorId]
  )

  return {
    hasAssistantAccess: assistantAccess.allowed,
    accessError: assistantAccess.reason || null,
    assignedDoctorId: currentUser?.assignedDoctorId || null,

    doctor: queueState.doctor,
    currentTicketNumber: queueState.currentTicketNumber,
    currentPatient: queueState.currentPatient,
    nextPatient: queueState.nextPatient,
    waitingQueue: queueState.waitingQueue,
    completedQueue: queueState.completedQueue,
    allAppointments: queueState.allAppointments,

    getClinicQueueState,
    advanceToNextPatient,
    lastRealtimeEvent,
  }
}
