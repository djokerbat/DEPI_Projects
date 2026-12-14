import { Link } from 'react-router-dom';
import { FiActivity, FiArrowRight, FiCalendar, FiClock, FiEdit3, FiRefreshCw, FiSearch } from 'react-icons/fi';
import HealthTopics from '../../components/common/HealthTopics';
import DoctorCard from '../../components/doctors/DoctorCard';
import styles from './Landing.module.css';

const STEPS = [
  { icon: FiSearch, title: 'Find a Doctor', text: 'Browse by specialty, compare experience and fees, and check working days.' },
  { icon: FiCalendar, title: 'Book an Appointment', text: 'Pick a date and a free time slot, then confirm in a few seconds.' },
  { icon: FiClock, title: 'Track Your Queue', text: 'See your number, who is being served and how long you are likely to wait.' },
];

const FEATURES = [
  { icon: FiCalendar, title: 'Easy Appointment Booking', text: 'Only free slots are offered, so two patients never get the same time.' },
  { icon: FiActivity, title: 'Smart Queue Tracking', text: 'Each doctor has a separate queue for every day and working period.' },
  { icon: FiEdit3, title: 'Appointment Management', text: 'Review upcoming and past visits, see details or cancel when plans change.' },
  { icon: FiRefreshCw, title: 'Real-Time-Like Status Updates', text: 'Status changes made at reception appear for patients (simulated in this browser).' },
];

export function Hero() {
  return (
    <section className={styles.hero}>
      <div className="container">
        <div className={styles.heroText}>
          <h1>Your Time Matters. Your Health Comes First.</h1>
          <p>Book your clinic visit online and follow your place in the queue, so you spend less time in the waiting room.</p>
          <div className="d-flex flex-wrap gap-3">
            <Link to="/book-appointment" className="btn btn-accent btn-lg">Book an Appointment</Link>
            <Link to="/doctors" className="btn btn-outline-light btn-lg">Explore Doctors</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TrustBar({ doctors, appointments }) {
  const stats = [
    [doctors.length, 'Doctors on our team'],
    [new Set(doctors.map((d) => d.specialty)).size, 'Medical specialties'],
    [appointments.filter((a) => a.status !== 'Cancelled').length, 'Demo appointments'],
    ['2', 'Daily clinic periods'],
  ];
  return (
    <section className={styles.trust} aria-label="Clinic facts">
      <div className="container">
        <dl className="row g-3 text-center mb-0">
          {stats.map(([value, label]) => (
            <div className="col-6 col-md-3" key={label}>
              <dd className={styles.stat}>{value}</dd>
              <dt className="text-muted fw-semibold small">{label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function SectionTitle({ title, text }) {
  return (
    <div className={styles.sectionTitle}>
      <h2>{title}</h2>
      <p className="text-muted">{text}</p>
    </div>
  );
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className={styles.section}>
      <div className="container">
        <SectionTitle title="How It Works" text="Three simple steps from searching to seeing your doctor." />
        <ol className="row g-4 list-unstyled mb-0">
          {STEPS.map(({ icon: Icon, title, text }, index) => (
            <li className="col-md-4" key={title}>
              <div className={styles.step}>
                <span className={styles.icon}><Icon aria-hidden="true" /></span>
                <h3 className="h5">{index + 1}. {title}</h3>
                <p className="text-muted mb-0">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Features() {
  return (
    <section id="features" className={`${styles.section} bg-white`}>
      <div className="container">
        <SectionTitle title="Features" text="Everything patients and reception need for a calmer clinic day." />
        <div className="row g-4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div className="col-sm-6 col-lg-3" key={title}>
              <div className="mq-card p-4 h-100">
                <span className={styles.icon}><Icon aria-hidden="true" /></span>
                <h3 className="h6">{title}</h3>
                <p className="text-muted small mb-0">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeaturedDoctors({ doctors }) {
  return (
    <section id="doctors" className={styles.section}>
      <div className="container">
        <SectionTitle title="Featured Doctors" text="Meet some of the specialists you can book with." />
        <div className="row g-4">
          {doctors.map((doctor) => (
            <div className="col-sm-6 col-lg-3" key={doctor.id}><DoctorCard doctor={doctor} /></div>
          ))}
        </div>
        <div className="text-center mt-4">
          <Link to="/doctors" className="btn btn-outline-primary">See all doctors <FiArrowRight aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" className={`${styles.section} bg-white`}>
      <div className="container">
        <div className="row gy-4 gx-lg-5 align-items-center">
          <div className="col-lg-6">
            <h2>A better patient experience</h2>
            <p className="text-muted">Waiting without knowing how long is one of the most frustrating parts of a clinic visit. MediQueue shows patients where they stand and gives reception one clear screen to run the day.</p>
            <p className="text-muted mb-4">Patients can arrive closer to their turn, and the front desk answers fewer “how long is it?” questions.</p>
            <h3 className="h6">Preventive health topics</h3>
            <HealthTopics columns="col-sm-6" />
          </div>
          <div className="col-lg-6">
            <div className={styles.aboutPhoto} role="img" aria-label="A doctor talking with a patient in a medical room" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className={styles.cta}>
      <div className="container text-center">
        <h2>Ready to skip the uncertainty?</h2>
        <p>Create a free demo account and book your first appointment.</p>
        <Link to="/register" className="btn btn-accent btn-lg">Get Started</Link>
      </div>
    </section>
  );
}
