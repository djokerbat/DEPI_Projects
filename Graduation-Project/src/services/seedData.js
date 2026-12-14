import { addDays, parseISODate, todayISO } from '../utils/dates';
import { createNotification } from '../utils/notifications';
import { periodOfTime } from '../utils/schedule';

const photo = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=600&h=600&q=80`;
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];

export const seedClinics = [
  { id: 'CLN-1', name: 'Nile Care Medical Center', type: 'Medical Center', area: 'Nasr City', address: '12 Abbas El Akkad St, Nasr City, Cairo, Egypt', city: 'Cairo', phone: '+201000000101', whatsapp: '201000000101', email: 'hello@nilecare.demo', website: 'https://example.com/nile-care', facebook: 'https://facebook.com', instagram: 'https://instagram.com', latitude: 30.0612, longitude: 31.3398, workingHours: 'Saturday–Thursday, 9:00 AM–9:00 PM', workingDays: ['Saturday','Sunday','Monday','Tuesday','Wednesday','Thursday'], openingTime: '09:00', closingTime: '21:00', description: 'A multi-specialty medical center with family-friendly care and experienced consultants.' },
  { id: 'CLN-2', name: 'Al Safa Specialized Center', type: 'Medical Center', area: 'Maadi', address: '8 Road 9, Maadi, Cairo, Egypt', city: 'Cairo', phone: '+201000000102', whatsapp: '201000000102', email: 'care@alsafa.demo', website: 'https://example.com/al-safa', facebook: 'https://facebook.com', instagram: 'https://instagram.com', latitude: 29.9602, longitude: 31.2569, workingHours: 'Saturday–Thursday, 10:00 AM–8:00 PM', workingDays: ['Saturday','Sunday','Monday','Tuesday','Wednesday','Thursday'], openingTime: '10:00', closingTime: '20:00', description: 'Specialized consultations and follow-up services in a comfortable clinic setting.' },
  { id: 'CLN-3', name: 'Dr. Omar Khalil Private Clinic', type: 'Private Clinic', area: 'Dokki', address: '21 Tahrir St, Dokki, Giza, Egypt', city: 'Giza', phone: '+201000000103', whatsapp: '201000000103', email: 'appointments@omarkhalil.demo', website: '', facebook: 'https://facebook.com', instagram: '', latitude: 30.0384, longitude: 31.2118, workingHours: 'Sunday–Thursday, 4:00 PM–9:00 PM', workingDays: ['Sunday','Monday','Tuesday','Wednesday','Thursday'], openingTime: '16:00', closingTime: '21:00', description: 'Independent family medicine practice led by Dr. Omar Khalil.' },
  { id: 'CLN-4', name: 'Dr. Salma Farouk Dermatology Clinic', type: 'Private Clinic', area: 'Heliopolis', address: '5 Baghdad St, Korba, Heliopolis, Cairo, Egypt', city: 'Cairo', phone: '+201000000104', whatsapp: '201000000104', email: 'skin@salmafarouk.demo', website: '', facebook: 'https://facebook.com', instagram: 'https://instagram.com', latitude: 30.0876, longitude: 31.3282, workingHours: 'Saturday, Monday, Wednesday, 5:00 PM–9:00 PM', workingDays: ['Saturday','Monday','Wednesday'], openingTime: '17:00', closingTime: '21:00', description: 'Private dermatology clinic for skin and hair consultations.' },
  { id: 'CLN-5', name: 'Dr. Karim Mansour Orthopedic Clinic', type: 'Private Clinic', area: 'New Cairo', address: 'Medical Park 2, Fifth Settlement, New Cairo, Cairo, Egypt', city: 'Cairo', phone: '+201000000105', whatsapp: '201000000105', email: 'ortho@karimmansour.demo', website: '', facebook: '', instagram: '', latitude: 30.0174, longitude: 31.4337, workingHours: 'Saturday–Tuesday, 10:00 AM–2:00 PM', workingDays: ['Saturday','Sunday','Monday','Tuesday'], openingTime: '10:00', closingTime: '14:00', description: 'Independent orthopedic practice focused on joint and sports injury care.' },
];

const doctor = (id, name, specialty, experience, fee, photoId, workingDays, periods, bio) => ({
  id, name, specialty, experience, fee, photo: photo(photoId), workingDays, periods, bio, available: true,
});

export const seedDoctors = [
  doctor('DOC-1', 'Dr. Nour El-Sayed', 'Cardiology', 14, 500, '1594824476967-48c8b964273f', EVERY_DAY, ['morning', 'evening'],
    'Consultant cardiologist focused on preventive heart care, hypertension and long-term follow-up. Known for explaining results in plain language.'),
  doctor('DOC-2', 'Dr. Omar Khalil', 'Family Medicine', 9, 300, '1612349317150-e413f6a5b16d', EVERY_DAY, ['morning', 'evening'],
    'Family physician caring for adults and children, with a special interest in diabetes management and routine health screening.'),
  doctor('DOC-3', 'Dr. Salma Farouk', 'Dermatology', 11, 400, '1559839734-2b71ea197ec2', [6, 0, 2, 4], ['evening'],
    'Dermatologist treating acne, eczema and pigmentation, with a practical approach to skin-care routines.'),
  doctor('DOC-4', 'Dr. Karim Mansour', 'Orthopedics', 16, 550, '1622253692010-333f2da6031d', [0, 1, 3, 4], ['morning'],
    'Orthopedic surgeon specialising in knee and shoulder injuries, sports medicine and rehabilitation planning.'),
  doctor('DOC-5', 'Dr. Hana Adel', 'Pediatrics', 8, 350, '1638202993928-7267aad84c31', [6, 0, 1, 2, 3], ['morning', 'evening'],
    'Pediatrician who follows growth, vaccination and childhood nutrition, and takes time to reassure parents and children.'),
  doctor('DOC-6', 'Dr. Youssef Nabil', 'Neurology', 18, 600, '1712215544003-af10130f8eb3', [1, 3, 6], ['evening'],
    'Neurologist managing migraine, epilepsy and nerve disorders with evidence-based treatment plans.'),
  doctor('DOC-7', 'Dr. Laila Hassan', 'Internal Medicine', 12, 400, '1659353888906-adb3e0041693', [0, 2, 4, 6], ['morning'],
    'Internist experienced in thyroid, digestive and chronic conditions that need coordinated care.'),
  doctor('DOC-8', 'Dr. Tarek Fouad', 'Ophthalmology', 10, 350, '1582750433449-648ed127bb54', [1, 2, 3, 4], ['evening'],
    'Ophthalmologist offering vision assessment, dry-eye treatment and diabetic eye screening.'),
].map((item) => ({ ...item, clinicId: ({ 'DOC-1': 'CLN-1', 'DOC-2': 'CLN-3', 'DOC-3': 'CLN-4', 'DOC-4': 'CLN-5', 'DOC-5': 'CLN-1', 'DOC-6': 'CLN-2', 'DOC-7': 'CLN-2', 'DOC-8': 'CLN-1' })[item.id] }));

const patient = (id, name, email, phone, gender, dob) => ({
  id, name, email, phone, gender, dob, password: '123456', role: 'patient', address: 'Cairo, Egypt', bloodType: '', createdAt: new Date().toISOString(),
});

export const seedUsers = [
  patient('USR-PATIENT', 'Mariam Ahmed', 'patient@mediqueue.demo', '01012345678', 'Female', '2001-04-12'),
  patient('USR-2', 'Ahmed Samir', 'ahmed.samir@example.com', '01122334455', 'Male', '1988-09-03'),
  patient('USR-3', 'Dina Mostafa', 'dina.mostafa@example.com', '01233445566', 'Female', '1995-01-22'),
  patient('USR-4', 'Mahmoud Ali', 'mahmoud.ali@example.com', '01544556677', 'Male', '1979-06-15'),
  patient('USR-5', 'Farida Tamer', 'farida.tamer@example.com', '01055667788', 'Female', '2015-11-08'),
  { id: 'USR-ADMIN', name: 'MediQueue Platform Admin', email: 'admin@mediqueue.demo', phone: '01000000000', password: '123456', role: 'admin', createdAt: new Date().toISOString() },
  { id: 'USR-RECEPTION', name: 'Nile Care Reception', email: 'reception@mediqueue.demo', phone: '01000000001', password: '123456', role: 'receptionist', clinicId: 'CLN-1', createdAt: new Date().toISOString() },
];

const nextWorkingDay = (doc, fromOffset, step = 1) => {
  let date = addDays(todayISO(), fromOffset);
  while (!doc.workingDays.includes(parseISODate(date).getDay())) date = addDays(date, step);
  return date;
};

// Dates are generated relative to "today" so the demo always has a live queue.
export function buildClinicSeed() {
  const appointments = [];
  const queue = [];
  const names = Object.fromEntries(seedUsers.map((u) => [u.id, u.name]));
  let counter = 1000;

  const add = (patientId, doctorId, date, time, status, queueStatus, queueNumber, reason = 'Routine check-up') => {
    const doc = seedDoctors.find((d) => d.id === doctorId);
    const clinic = seedClinics.find((c) => c.id === doc?.clinicId);
    const id = `APT-${counter += 1}`;
    appointments.push({
      id, patientId, patientName: names[patientId], doctorId, doctorName: doc.name, specialty: doc.specialty,
      fee: doc.fee, clinicId: doc.clinicId, clinicName: clinic?.name || '', date, time, reason, status, createdAt: new Date().toISOString(),
    });
    if (queueStatus) {
      queue.push({
        id: `QUE-${counter}`, queueNumber, patientId, patientName: names[patientId], doctorId,
        appointmentId: id, date, period: periodOfTime(time), time, status: queueStatus,
      });
    }
  };

  const today = todayISO();
  add('USR-2', 'DOC-1', today, '09:00', 'Completed', 'Completed', 1, 'Blood pressure follow-up');
  add('USR-3', 'DOC-1', today, '09:30', 'Confirmed', 'In Progress', 2, 'Palpitations');
  add('USR-4', 'DOC-1', today, '10:00', 'Confirmed', 'Waiting', 3, 'ECG review');
  add('USR-PATIENT', 'DOC-1', today, '10:30', 'Confirmed', 'Waiting', 4, 'Annual heart check');
  add('USR-5', 'DOC-1', today, '11:00', 'Confirmed', 'Waiting', 5);
  add('USR-5', 'DOC-2', today, '17:00', 'Confirmed', 'Waiting', 1, 'Fever and cough');
  add('USR-4', 'DOC-2', today, '17:30', 'Confirmed', 'Waiting', 2);

  const [, , derm, ortho, peds] = seedDoctors;
  add('USR-PATIENT', 'DOC-3', nextWorkingDay(derm, 3), '18:00', 'Pending', null, 0, 'Skin irritation');
  add('USR-3', 'DOC-4', nextWorkingDay(ortho, 2), '10:00', 'Pending', null, 0, 'Knee pain');
  add('USR-PATIENT', 'DOC-5', nextWorkingDay(peds, -20, -1), '09:30', 'Completed', null, 0);
  add('USR-PATIENT', 'DOC-4', nextWorkingDay(ortho, -9, -1), '11:30', 'Cancelled', null, 0, 'Shoulder pain');

  const hoursAgo = (h) => new Date(Date.now() - h * 3600000).toISOString();
  const notifications = [
    createNotification('USR-PATIENT', 'confirmed', 'Appointment confirmed', 'Your visit with Dr. Nour El-Sayed today is confirmed. Your queue number is 4.', hoursAgo(5)),
    createNotification('USR-PATIENT', 'booked', 'Appointment booked successfully', 'Your request with Dr. Salma Farouk is waiting for confirmation.', hoursAgo(26)),
  ];

  return { doctors: seedDoctors, appointments, queue, notifications };
}
