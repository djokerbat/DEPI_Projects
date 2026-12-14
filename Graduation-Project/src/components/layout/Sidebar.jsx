import { NavLink } from 'react-router-dom';
import { adminLinks, patientLinks, receptionistLinks } from './navigation';
import styles from './Sidebar.module.css';

export default function Sidebar({ role, open, onClose }) {
  const links = role === 'admin' ? adminLinks : role === 'receptionist' ? receptionistLinks : patientLinks;
  return (
    <>
      {open && <button type="button" className={styles.overlay} onClick={onClose} aria-label="Close menu" />}
      <aside className={`${styles.sidebar} ${open ? styles.open : ''}`}>
        <nav aria-label="Dashboard">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={onClose} className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}>
              <Icon aria-hidden="true" /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
