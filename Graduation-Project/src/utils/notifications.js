import { createId } from './ids';

export const createNotification = (userId, type, title, message, createdAt = new Date().toISOString()) => ({
  id: createId('NTF'), userId, type, title, message, read: false, createdAt,
});

export const addNotification = (state, ...args) => ({
  ...state,
  notifications: [createNotification(...args), ...state.notifications],
});
