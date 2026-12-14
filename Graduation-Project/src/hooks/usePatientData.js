import { useMemo } from 'react';
import { isUpcoming } from '../utils/appointments';
import { sortByDateTime, todayISO } from '../utils/dates';
import useAuth from './useAuth';
import useData from './useData';

// Everything that belongs to the signed-in patient.
export default function usePatientData() {
  const { user } = useAuth();
  const { appointments, queue, notifications } = useData();

  return useMemo(() => {
    const mine = appointments.filter((a) => a.patientId === user.id).sort(sortByDateTime);
    return {
      appointments: mine,
      upcoming: mine.filter(isUpcoming),
      queueEntries: queue
        .filter((e) => e.patientId === user.id && e.date >= todayISO() && e.status !== 'Cancelled')
        .sort(sortByDateTime),
      notifications: notifications.filter((n) => n.userId === user.id),
    };
  }, [appointments, queue, notifications, user.id]);
}
