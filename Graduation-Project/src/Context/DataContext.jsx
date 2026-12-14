import { createContext, useEffect, useMemo, useRef, useState } from 'react';
import * as appointmentActions from '../utils/appointmentActions';
import * as clinicActions from '../utils/clinicActions';
import * as queueActions from '../utils/queueActions';
import { KEYS, readStorage, writeStorage } from '../utils/storage';
import { resetClinicData } from '../services/initStorage';

export const DataContext = createContext(null);

const SLICES = ['doctors', 'clinics', 'appointments', 'queue', 'notifications', 'joinRequests'];
const loadState = () => Object.fromEntries(SLICES.map((name) => [name, readStorage(KEYS[name], [])]));
const actions = { ...appointmentActions, ...queueActions, ...clinicActions };

export default function DataProvider({ children }) {
  const [state, setState] = useState(loadState);
  const stateRef = useRef(state);

  const api = useMemo(() => {
    const commit = (next) => {
      stateRef.current = next;
      setState(next);
    };
    // Each action runs on the latest state, then is saved immediately.
    const bound = Object.fromEntries(
      Object.entries(actions).map(([name, action]) => [name, (input) => {
        const result = action(stateRef.current, input);
        if (result.state) {
          SLICES.forEach((slice) => {
            if (result.state[slice] !== stateRef.current[slice]) writeStorage(KEYS[slice], result.state[slice]);
          });
          commit(result.state);
        }
        return result;
      }]),
    );
    const submitJoinRequest = (request) => { const next = { ...stateRef.current, joinRequests: [...(stateRef.current.joinRequests || []), request] }; writeStorage(KEYS.joinRequests, next.joinRequests); commit(next); return { success: true }; };
    const reviewJoinRequest = ({ id, status, clinic }) => { const current = stateRef.current; const request = (current.joinRequests || []).find((r) => r.id === id); if (!request || request.status !== 'Pending') return { error: 'This request is no longer pending.' }; const next = { ...current, joinRequests: current.joinRequests.map((r) => r.id === id ? { ...r, status, reviewedAt: new Date().toISOString() } : r), ...(clinic ? { clinics: [...current.clinics, clinic] } : {}) }; writeStorage(KEYS.joinRequests, next.joinRequests); if (clinic) writeStorage(KEYS.clinics, next.clinics); commit(next); return { success: true }; };
    return { ...bound, submitJoinRequest, reviewJoinRequest, resetDemoData: () => commit(resetClinicData()), reload: () => commit(loadState()) };
  }, []);

  // Keep other open tabs in step (e.g. admin in one tab, patient in another).
  useEffect(() => {
    const sync = (event) => {
      if (Object.values(KEYS).includes(event.key)) api.reload();
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [api]);

  const value = useMemo(() => ({ ...state, ...api }), [state, api]);
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
