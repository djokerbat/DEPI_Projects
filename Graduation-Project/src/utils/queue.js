import { AVG_CONSULTATION_MINUTES } from './constants';

const ACTIVE = ['Called', 'In Progress'];

export const sameQueue = (a, b) => a.doctorId === b.doctorId && a.date === b.date && a.period === b.period;

export const getQueueGroup = (queue, doctorId, date, period) =>
  queue
    .filter((e) => e.doctorId === doctorId && e.date === date && e.period === period)
    .sort((a, b) => a.queueNumber - b.queueNumber);

export const getCurrentEntry = (entries) => entries.find((e) => ACTIVE.includes(e.status)) || null;

export function getQueueStats(entries) {
  const relevant = entries.filter((e) => e.status !== 'Cancelled');
  const waiting = relevant.filter((e) => e.status === 'Waiting');
  const completed = relevant.filter((e) => e.status === 'Completed').length;
  return {
    total: relevant.length,
    waiting,
    completed,
    skipped: relevant.filter((e) => e.status === 'Skipped'),
    current: getCurrentEntry(relevant),
    estimatedWait: waiting.length * AVG_CONSULTATION_MINUTES,
    progress: relevant.length ? Math.round((completed / relevant.length) * 100) : 0,
  };
}

// What one patient sees about their own place in the line.
export function getPatientPosition(queue, entry) {
  const entries = queue.filter((e) => sameQueue(e, entry) && e.status !== 'Cancelled');
  const ahead = ['Waiting', 'Called'].includes(entry.status)
    ? entries.filter(
        (e) => e.id !== entry.id && (ACTIVE.includes(e.status) || (e.status === 'Waiting' && e.queueNumber < entry.queueNumber)),
      ).length
    : 0;
  const current = getCurrentEntry(entries);
  let progress = 0;
  if (entry.status === 'Completed' || entry.status === 'In Progress' || entry.status === 'Called') progress = 100;
  else if (entry.status === 'Waiting') {
    const before = entries.filter((e) => e.queueNumber < entry.queueNumber).length;
    progress = before ? Math.round(((before - Math.min(ahead, before)) / before) * 90) + 5 : 90;
  }
  return { ahead, current, estimatedWait: ahead * AVG_CONSULTATION_MINUTES, progress };
}

export const nextQueueNumber = (queue, appointment, period) =>
  getQueueGroup(queue, appointment.doctorId, appointment.date, period).reduce((max, e) => Math.max(max, e.queueNumber), 0) + 1;
