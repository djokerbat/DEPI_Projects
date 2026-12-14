// Pure functions: (state, input) => { state, ...extra } or { error }.
import { formatDate, formatTime, todayISO } from './dates';
import { createId } from './ids';
import { addNotification } from './notifications';
import { nextQueueNumber } from './queue';
import { getDaySlots, periodOfTime } from './schedule';

const when = (a) => `${formatDate(a.date)} at ${formatTime(a.time)}`;

export function bookAppointment(state, { patient, doctorId, date, time, reason }) {
  const doctor = state.doctors.find((d) => d.id === doctorId);
  if (!doctor) return { error: 'This doctor is no longer available.' };
  const slot = getDaySlots(doctor, date, state.appointments).find((s) => s.time === time);
  if (!slot?.available) return { error: 'This time slot is no longer available. Please choose another one.' };
  const clash = state.appointments.some(
    (a) => a.patientId === patient.id && a.date === date && a.time === time && a.status !== 'Cancelled',
  );
  if (clash) return { error: 'You already have an appointment at this date and time.' };

  const clinic = (state.clinics || []).find((c) => c.id === doctor.clinicId);
  const appointment = {
    id: createId('APT'),
    patientId: patient.id,
    patientName: patient.name,
    doctorId,
    doctorName: doctor.name,
    specialty: doctor.specialty,
    clinicId: doctor.clinicId || '',
    clinicName: clinic?.name || 'Location not assigned',
    fee: doctor.fee,
    date,
    time,
    reason: reason.trim(),
    status: 'Pending',
    createdAt: new Date().toISOString(),
  };
  const next = { ...state, appointments: [...state.appointments, appointment] };
  return {
    appointment,
    state: addNotification(next, patient.id, 'booked', 'Appointment booked successfully',
      `Your request with ${doctor.name} on ${when(appointment)} is waiting for confirmation.`),
  };
}

export function confirmAppointment(state, id) {
  const appointment = state.appointments.find((a) => a.id === id);
  if (!appointment || appointment.status !== 'Pending') return { error: 'Only pending appointments can be confirmed.' };
  if (appointment.date < todayISO()) return { error: 'This appointment date has already passed.' };

  const period = periodOfTime(appointment.time);
  const entry = {
    id: createId('QUE'),
    queueNumber: nextQueueNumber(state.queue, appointment, period),
    patientId: appointment.patientId,
    patientName: appointment.patientName,
    doctorId: appointment.doctorId,
    appointmentId: id,
    date: appointment.date,
    period,
    time: appointment.time,
    status: 'Waiting',
  };
  const next = {
    ...state,
    appointments: state.appointments.map((a) => (a.id === id ? { ...a, status: 'Confirmed' } : a)),
    queue: [...state.queue, entry],
  };
  return {
    state: addNotification(next, appointment.patientId, 'confirmed', 'Appointment confirmed',
      `${appointment.doctorName}, ${when(appointment)}. Your queue number is ${entry.queueNumber}.`),
  };
}

export function cancelAppointment(state, id) {
  const appointment = state.appointments.find((a) => a.id === id);
  if (!appointment || !['Pending', 'Confirmed'].includes(appointment.status)) {
    return { error: 'This appointment cannot be cancelled.' };
  }
  const next = {
    ...state,
    appointments: state.appointments.map((a) => (a.id === id ? { ...a, status: 'Cancelled' } : a)),
    queue: state.queue.map((e) => (e.appointmentId === id && e.status !== 'Completed' ? { ...e, status: 'Cancelled' } : e)),
  };
  return {
    state: addNotification(next, appointment.patientId, 'cancelled', 'Appointment cancelled',
      `Your appointment with ${appointment.doctorName} on ${when(appointment)} was cancelled.`),
  };
}
