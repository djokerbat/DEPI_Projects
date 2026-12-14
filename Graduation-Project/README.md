# MediQueue – Smart Clinic Appointment & Queue Tracker

A university graduation project for the Front-End Development track. Patients discover nearby medical centers and private clinics, filter doctors by specialty and location, book appointments, and track their place in the queue. Reception (admin) manages locations, doctors, appointments, patients and the daily queue.

> **This is a front-end simulation. There is no backend, server, database or custom API.** All data lives in the current browser only and is not synchronized between devices or users. Clinic names, addresses, phone numbers, coordinates and social links are fictional demo records and must not be used as real medical contact information.

## التشغيل بسرعة (Arabic quick start)

1. ثبّتي Node.js نسخة 20 أو أحدث من nodejs.org.
2. فكي ضغط الملف وافتحي الفولدر `mediqueue` في VS Code.
3. في الـ Terminal: `npm install` وبعدها `npm run dev`.
4. افتحي الرابط الظاهر (غالبًا http://localhost:5173).

## Technologies

React 18 + Vite · JavaScript (ES6+) and JSX · Bootstrap 5 · CSS Modules · React Router DOM 7 · Context API · Axios · FullCalendar React · React Icons · React Hot Toast · localStorage

## Installation and running

Requires Node.js 20 or newer.

```bash
npm install
npm run dev       # development server
npm run build     # production build into dist/
npm run preview   # serve the production build
```

## Demo credentials

| Role | Email | Password |
| --- | --- | --- |
| Patient | patient@mediqueue.demo | 123456 |
| Admin / Receptionist | admin@mediqueue.demo | 123456 |

Demo authentication only. Passwords are stored in plain text in localStorage, which is **not** secure for real use.

## Folder structure

```
src/
  assets/        (reserved for local images)
  components/    common, layout, doctors, appointments, queue, calendar, dashboard
  pages/         public, patient, admin
  Context/       UserContext (authentication) · DataContext (clinic data)
  hooks/         useAuth, useData, usePatientData, useForm, …
  services/      Axios client, health API, seed data, storage initialization
  utils/         pure logic: queue, schedule, actions, validators, dates
  routes/        router, ProtectedRoutes, AdminRoutes, GuestRoutes
  styles/        global theme
```

## How the data works (localStorage)

`services/initStorage.js` runs before the app renders and fills any missing key with demo data: `mq_users`, `mq_session`, `mq_clinics`, `mq_doctors`, `mq_appointments`, `mq_queue`, `mq_notifications`.

- With "Remember me" the session is kept in localStorage; without it, in sessionStorage (until the tab closes).
- Sample dates are generated relative to the day the data is first created. **Before a demo on a later day, sign in as admin and click "Reset demo data"** to get a live queue for today.
- Two tabs of the same browser stay in step. To show patient and admin side by side, sign in to each with "Remember me" turned off.

## API usage

Preventive health topics are requested with Axios from the public, key-free **MyHealthfinder API** (U.S. Office of Disease Prevention and Health Promotion):
`GET https://odphp.health.gov/myhealthfinder/api/v4/itemlist.json?Type=topic`

If the request fails (offline, blocked, or changed), the app shows local sample topics and says so on screen. The API has no clinic data, so doctors, appointments and queues are seeded locally.

Photographs are loaded from Unsplash (internet required). If a doctor photo cannot load, initials are shown.

## Clinic discovery and booking

- The Clinics page supports Medical Centers and Private Clinics, with address, phone, WhatsApp, working hours, social links and map directions.
- Use my location requests browser geolocation permission and sorts the sample clinics by straight-line distance. If permission is declined, filter manually by area.
- The booking flow is Clinic → Specialty → Doctor → Date & time → Confirm. Doctors are assigned to one demo location in the seed data. A Private Clinic is limited to one assigned doctor; Medical Centers can have multiple doctors.
- Admin → Clinics can add, edit and delete locations. Admin → Doctors assigns each doctor to a location.
- Google Maps directions open externally. The listed clinic details and coordinates are fictional sample data.

## Queue rules

- One queue per **doctor + date + period** (morning 9–13, evening 17–21).
- Booking creates a **Pending** appointment with an Appointment ID. When reception **confirms** it, a separate queue number is assigned.
- Call Next → Start → Complete. A patient can be skipped and recalled. Only today's queue can be managed.
- Estimated wait = patients ahead × 15 minutes.
- Notifications are simulated in-app messages; there are no real push notifications.

## Suggested demo script

1. Sign in as patient → book an appointment.
2. Sign in as admin → Appointments → confirm it.
3. Admin → Queue → Call Next, Start, Complete.
4. Sign in as patient → My Queue and Notifications.
