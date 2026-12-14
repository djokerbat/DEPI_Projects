// Small safe wrapper around localStorage (it can throw or hold corrupted JSON).
export const KEYS = {
  users: 'mq_users',
  session: 'mq_session',
  doctors: 'mq_doctors',
  clinics: 'mq_clinics',
  appointments: 'mq_appointments',
  queue: 'mq_queue',
  notifications: 'mq_notifications',
  joinRequests: 'mq_join_requests',
};

export function readStorage(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
