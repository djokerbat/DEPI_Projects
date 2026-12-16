# MediQueue — Smart Clinic & Queue Management System

A role-based React web application built for **DEPI Graduation Project** that connects patients with clinics across **Gharbia Governorate**, enabling structured 15-minute appointment booking, real-time queue tracking, live clinic queue management, and post-visit doctor ratings.

## Key Features

- **Landing & Role-Based Onboarding**
  - Clean welcome page (`/`) with direct **Log In** (`/login`) and **Create Account** (`/choose-role`) flows.
  - Separate registration forms for **Patient** (Full Name, Phone, Gharbia City, Password) and **Doctor** (Full Name, Phone, Arabic Medical Specialty, Gharbia City, Exact Clinic Address, Working Hours, Password) with strict validation.
- **Patient Portal (`/patient`)**
  - **Book Appointment**: City-aware nearby clinic recommendations, interactive Gharbia city switcher, medical specialty discovery (including newly registered doctors), specialty doctors listing with sorting (**Nearest to Me** / **Highest Rated**), and 15-minute slot booking generated dynamically from each doctor's working hours with real double-booking prevention.
  - **My Queue**: Real-time queue ticket tracking (`Current Turn in Clinic`, `Your Ticket Number`, `Status & Estimated Wait`), urgent live alert banners when you are next or called inside, and booking cancellation.
  - **My Profile**: Patient profile details plus **Past Visits & Doctor Reviews** with interactive star ratings that update each doctor's average rating across the platform.
- **Doctor Clinic Dashboard (`/assistant`)**
  - Live consultation control panel showing **Inside Consultation Room Now** and **Next Patient (Up Next)** with one-click **Admit Next Patient** that updates patient queues in real time (even across open browser tabs via `localStorage` storage events) and moves completed consultations into the patient's review history.
  - **Today's Bookings List** with color-coded statuses, **Add Walk-in Booking** modal, and **Reset Queue for Demo**.

## Demo Accounts (Pre-Seeded)

| Role | Phone Number | Password | Name |
| --- | --- | --- | --- |
| **Patient** | `01012345678` | `123456` | Mariam Ahmed (Ticket `#13` with Dr. Ahmed El-Menshawy) |
| **Doctor** | `01098765432` | `123456` | Dr. Ahmed El-Menshawy (Clinic Queue `#11` Inside, `#12` Up Next) |

> **Tip for Live Demo:** Open two browser tabs — log in as the **Doctor** in Tab 1 and **Patient** in Tab 2 (`My Queue`). Clicking **Admit Next Patient** in the Doctor tab updates the Patient tab automatically in real time!

## Tech Stack

- **React 19** + **Vite 8**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **React Router v7** (`react-router-dom`)
- **Lucide Icons** (`lucide-react`)

## Running Locally

```bash
npm install
npm run dev
```

## Production Build & Lint

```bash
npm run lint
npm run build
```
