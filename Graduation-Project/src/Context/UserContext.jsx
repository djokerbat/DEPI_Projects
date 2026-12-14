import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { createId } from '../utils/ids';
import { KEYS, readStorage, writeStorage } from '../utils/storage';

export const UserContext = createContext(null);

// Never hand passwords to the UI.
const sanitize = ({ password, ...user }) => user;

const readSession = () => sessionStorage.getItem(KEYS.session) || localStorage.getItem(KEYS.session);

const clearSession = () => {
  sessionStorage.removeItem(KEYS.session);
  localStorage.removeItem(KEYS.session);
};

export default function UserProvider({ children }) {
  const [users, setUsers] = useState(() => readStorage(KEYS.users, []));
  const [userId, setUserId] = useState(readSession);

  useEffect(() => {
    const sync = (event) => {
      if (event.key === KEYS.users) setUsers(readStorage(KEYS.users, []));
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const saveUsers = useCallback((next) => {
    writeStorage(KEYS.users, next);
    setUsers(next);
  }, []);

  const startSession = useCallback((id, remember) => {
    clearSession();
    (remember ? localStorage : sessionStorage).setItem(KEYS.session, id);
    setUserId(id);
  }, []);

  const login = useCallback((email, password, remember) => {
    const match = readStorage(KEYS.users, []).find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
    );
    if (!match) return { error: 'Incorrect email or password.' };
    startSession(match.id, remember);
    return { user: sanitize(match) };
  }, [startSession]);

  const register = useCallback(({ name, email, phone, password }) => {
    const all = readStorage(KEYS.users, []);
    const normalized = email.trim().toLowerCase();
    if (all.some((u) => u.email.toLowerCase() === normalized)) return { error: 'An account with this email already exists.' };
    const user = {
      id: createId('USR'), name: name.trim(), email: normalized, phone: phone.trim(), password,
      role: 'patient', gender: '', dob: '', address: '', bloodType: '', createdAt: new Date().toISOString(),
    };
    saveUsers([...all, user]);
    startSession(user.id, true);
    return { user: sanitize(user) };
  }, [saveUsers, startSession]);

  const createReceptionist = useCallback(({ name, email, phone, password, clinicId }) => {
    const all = readStorage(KEYS.users, []);
    const normalized = email.trim().toLowerCase();
    if (all.some((u) => u.email.toLowerCase() === normalized)) return { error: 'This email is already registered.' };
    const user = { id: createId('USR'), name: name.trim(), email: normalized, phone: phone.trim(), password: password || '123456', role: 'receptionist', clinicId, createdAt: new Date().toISOString() };
    saveUsers([...all, user]);
    return { user: sanitize(user) };
  }, [saveUsers]);

  const logout = useCallback(() => {
    clearSession();
    setUserId(null);
  }, []);

  const updateProfile = useCallback((changes) => {
    saveUsers(readStorage(KEYS.users, []).map((u) => (u.id === userId ? { ...u, ...changes } : u)));
  }, [saveUsers, userId]);

  const value = useMemo(() => {
    const found = users.find((u) => u.id === userId);
    return {
      user: found ? sanitize(found) : null,
      patients: users.filter((u) => u.role === 'patient').map(sanitize),
      login, register, logout, updateProfile, createReceptionist,
    };
  }, [users, userId, login, register, logout, updateProfile, createReceptionist]);

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}
