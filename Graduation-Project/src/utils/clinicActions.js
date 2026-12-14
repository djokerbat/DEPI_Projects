// Doctor, notification and patient-name updates.
import { isUpcoming } from './appointments';
import { cancelAppointment } from './appointmentActions';
import { createId } from './ids';

export function saveDoctor(state, doctor) {
  if (!doctor.id) {
    return { state: { ...state, doctors: [...state.doctors, { ...doctor, id: createId('DOC') }] } };
  }
  const renamed = state.appointments.map((a) =>
    a.doctorId === doctor.id && isUpcoming(a) ? { ...a, doctorName: doctor.name, specialty: doctor.specialty } : a,
  );
  return {
    state: { ...state, doctors: state.doctors.map((d) => (d.id === doctor.id ? doctor : d)), appointments: renamed },
  };
}

// Upcoming appointments of a removed doctor are cancelled and patients notified.
export function deleteDoctor(state, id) {
  const cancelled = state.appointments
    .filter((a) => a.doctorId === id && isUpcoming(a))
    .reduce((current, a) => cancelAppointment(current, a.id).state || current, state);
  return { state: { ...cancelled, doctors: cancelled.doctors.filter((d) => d.id !== id) } };
}

export const markRead = (state, id) => ({
  state: { ...state, notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) },
});

export const markAllRead = (state, userId) => ({
  state: { ...state, notifications: state.notifications.map((n) => (n.userId === userId ? { ...n, read: true } : n)) },
});

export const renamePatient = (state, { id, name }) => {
  const rename = (item) => (item.patientId === id ? { ...item, patientName: name } : item);
  return { state: { ...state, appointments: state.appointments.map(rename), queue: state.queue.map(rename) } };
};


export function saveClinic(state, clinic) {
  if (!clinic.id) return { state: { ...state, clinics: [...(state.clinics || []), { ...clinic, id: createId('CLN') }] } };
  return { state: { ...state, clinics: (state.clinics || []).map((item) => item.id === clinic.id ? clinic : item) } };
}

export function deleteClinic(state, id) {
  const doctors = state.doctors.map((doctor) => doctor.clinicId === id ? { ...doctor, clinicId: '' } : doctor);
  return { state: { ...state, clinics: (state.clinics || []).filter((clinic) => clinic.id !== id), doctors } };
}
