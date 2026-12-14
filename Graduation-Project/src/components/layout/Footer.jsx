import { Link } from 'react-router-dom';
import Logo from './Logo';
import styles from './Footer.module.css';

export default function Footer({ compact = false }) {
  if (compact) {
    return <footer className={styles.compact}>MediQueue graduation project · Front-end demo, data stays in this browser.</footer>;
  }
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-5">
            <Logo light />
            <p className={styles.text}>Smart clinic appointment booking and queue tracking, designed to give patients their time back.</p>
          </div>
          <div className="col-6 col-lg-3">
            <h2 className={styles.heading}>Explore</h2>
            <Link to="/#how-it-works">How It Works</Link>
            <Link to="/#features">Features</Link>
            <Link to="/#about">About</Link>
            <Link to="/doctors">Doctors</Link>
          </div>
          <div className="col-6 col-lg-4">
            <h2 className={styles.heading}>Account</h2>
            <Link to="/login">Login</Link>
            <Link to="/register">Create account</Link>
            <Link to="/book-appointment">Book an appointment</Link>
          </div>
        </div>
        <p className={styles.note}>University front-end project. Simulated data only; not a real medical service.</p>
      </div>
    </footer>
  );
}
