import { FiActivity, FiBell, FiCalendar, FiClock, FiFileText, FiGrid, FiPlusCircle, FiUser, FiUserCheck, FiUsers, FiMapPin } from 'react-icons/fi';

export const patientLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: FiGrid },
  { to: '/clinics', label: 'Clinics', icon: FiMapPin },
  { to: '/doctors', label: 'Doctors', icon: FiUserCheck },
  { to: '/book-appointment', label: 'Book Appointment', icon: FiPlusCircle },
  { to: '/my-appointments', label: 'My Appointments', icon: FiCalendar },
  { to: '/my-queue', label: 'My Queue', icon: FiClock },
  { to: '/history', label: 'History', icon: FiFileText },
  { to: '/notifications', label: 'Notifications', icon: FiBell },
  { to: '/profile', label: 'Profile', icon: FiUser },
];

export const adminLinks = [
  { to: '/admin', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/admin/appointments', label: 'Appointments', icon: FiFileText },
  { to: '/admin/queue', label: 'Queue', icon: FiActivity },
  { to: '/admin/clinics', label: 'Clinics', icon: FiMapPin },
  { to: '/admin/doctors', label: 'Doctors', icon: FiUserCheck },
  { to: '/admin/patients', label: 'Patients', icon: FiUsers },
  { to: '/admin/calendar', label: 'Calendar', icon: FiCalendar },
  { to: '/admin/join-requests', label: 'Clinic Join Requests', icon: FiMapPin },
  { to: '/admin/receptionists', label: 'Receptionist Accounts', icon: FiUsers },
];

export const receptionistLinks = [
  { to: '/reception', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/reception/appointments', label: 'Clinic Appointments', icon: FiFileText },
  { to: '/reception/queue', label: 'Clinic Queue', icon: FiActivity },
];
export const homePath = (user) => (user?.role === 'admin' ? '/admin' : user?.role === 'receptionist' ? '/reception' : '/dashboard');
