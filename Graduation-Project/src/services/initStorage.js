import { KEYS, readStorage, writeStorage } from '../utils/storage';
import { buildClinicSeed, seedUsers, seedClinics } from './seedData';

// Fills only the keys that are missing (or corrupted), so user changes are kept.
export function initializeStorage() {
  if (!Array.isArray(readStorage(KEYS.users))) writeStorage(KEYS.users, seedUsers);
  else { const users = readStorage(KEYS.users, []); if (!users.some((u) => u.email === 'reception@mediqueue.demo')) writeStorage(KEYS.users, [...users, seedUsers.find((u) => u.email === 'reception@mediqueue.demo')]); }
  if (!Array.isArray(readStorage(KEYS.clinics))) writeStorage(KEYS.clinics, seedClinics);
  const savedDoctors = readStorage(KEYS.doctors, []);
  if (Array.isArray(savedDoctors) && savedDoctors.length && savedDoctors.some((doctor) => !doctor.clinicId)) {
    const defaultLocations = ['CLN-1', 'CLN-3', 'CLN-4', 'CLN-5', 'CLN-1', 'CLN-2', 'CLN-2', 'CLN-1'];
    writeStorage(KEYS.doctors, savedDoctors.map((doctor, index) => ({ ...doctor, clinicId: doctor.clinicId || defaultLocations[index % defaultLocations.length] })));
  }
  if (!Array.isArray(readStorage(KEYS.joinRequests))) writeStorage(KEYS.joinRequests, []);
  const clinicKeys = ['doctors', 'appointments', 'queue', 'notifications'];
  if (clinicKeys.some((name) => !Array.isArray(readStorage(KEYS[name])))) resetClinicData();
}

export function resetClinicData() {
  const seed = buildClinicSeed();
  writeStorage(KEYS.clinics, seedClinics);
  Object.entries(seed).forEach(([name, value]) => writeStorage(KEYS[name], value));
  return { ...seed, clinics: seedClinics };
}
