import { todayISO } from './dates';

export const isUpcoming = (a) => ['Pending', 'Confirmed'].includes(a.status) && a.date >= todayISO();

export function canCancel(appointment, queue) {
  if (!isUpcoming(appointment)) return false;
  const entry = queue.find((e) => e.appointmentId === appointment.id);
  return !entry || !['Called', 'In Progress', 'Completed'].includes(entry.status);
}
