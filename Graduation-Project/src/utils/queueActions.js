import { todayISO } from './dates';
import { addNotification } from './notifications';
import { getCurrentEntry, sameQueue } from './queue';

const setStatus = (state, entryId, status) => ({
  ...state,
  queue: state.queue.map((e) => (e.id === entryId ? { ...e, status } : e)),
});

const doctorName = (state, id) => state.doctors.find((d) => d.id === id)?.name || 'your doctor';

const notifyCalled = (state, entry) =>
  addNotification(state, entry.patientId, 'called', 'Your turn has been called',
    `Number ${entry.queueNumber}, please proceed to ${doctorName(state, entry.doctorId)}.`);

// Warn the next two waiting patients, once per queue entry.
function notifyApproaching(state, reference) {
  const nextUp = state.queue
    .filter((e) => sameQueue(e, reference) && e.status === 'Waiting' && !e.alerted)
    .sort((a, b) => a.queueNumber - b.queueNumber)
    .slice(0, 2);
  return nextUp.reduce(
    (current, entry) => {
      const flagged = { ...current, queue: current.queue.map((e) => (e.id === entry.id ? { ...e, alerted: true } : e)) };
      return addNotification(flagged, entry.patientId, 'approaching', 'Your turn is approaching',
        `Number ${entry.queueNumber} with ${doctorName(current, entry.doctorId)}. Please stay close to the clinic.`);
    },
    state,
  );
}

const findToday = (state, entryId) => {
  const entry = state.queue.find((e) => e.id === entryId);
  return entry && entry.date === todayISO() ? entry : null;
};

const isBusy = (state, reference) => Boolean(getCurrentEntry(state.queue.filter((e) => sameQueue(e, reference))));

export function callNext(state, { doctorId, date, period }) {
  const reference = { doctorId, date, period };
  if (date !== todayISO()) return { error: "Only today's queue can be managed." };
  if (isBusy(state, reference)) return { error: 'Finish or skip the current patient first.' };
  const next = state.queue
    .filter((e) => sameQueue(e, reference) && e.status === 'Waiting')
    .sort((a, b) => a.queueNumber - b.queueNumber)[0];
  if (!next) return { error: 'No patients are waiting.' };
  return { entry: next, state: notifyApproaching(notifyCalled(setStatus(state, next.id, 'Called'), next), next) };
}

export function startConsultation(state, entryId) {
  const entry = findToday(state, entryId);
  if (!entry || entry.status !== 'Called') return { error: 'The patient must be called first.' };
  return { state: setStatus(state, entryId, 'In Progress') };
}

export function completeConsultation(state, entryId) {
  const entry = findToday(state, entryId);
  if (!entry || entry.status !== 'In Progress') return { error: 'There is no consultation in progress.' };
  const next = setStatus(state, entryId, 'Completed');
  return {
    state: {
      ...next,
      appointments: next.appointments.map((a) => (a.id === entry.appointmentId ? { ...a, status: 'Completed' } : a)),
    },
  };
}

export function skipPatient(state, entryId) {
  const entry = findToday(state, entryId);
  if (!entry || !['Waiting', 'Called'].includes(entry.status)) return { error: 'This patient cannot be skipped.' };
  return { state: setStatus(state, entryId, 'Skipped') };
}

export function recallPatient(state, entryId) {
  const entry = findToday(state, entryId);
  if (!entry || !['Skipped', 'Called'].includes(entry.status)) return { error: 'This patient cannot be recalled.' };
  if (entry.status === 'Skipped' && isBusy(state, entry)) return { error: 'Finish or skip the current patient first.' };
  return { state: notifyCalled(setStatus(state, entryId, 'Called'), entry) };
}
