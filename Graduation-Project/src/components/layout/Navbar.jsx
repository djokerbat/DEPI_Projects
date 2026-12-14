import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiBell, FiLogOut, FiMenu, FiX } from 'react-icons/fi';
import useAuth from '../../hooks/useAuth';
import useData from '../../hooks/useData';
import Avatar from '../common/Avatar';
import Logo from './Logo';
import { homePath } from './navigation';
import styles from './Navbar.module.css';

const publicLinks = [
  { to: '/', label: 'Home' },
  { to: '/#doctors', label: 'Doctors' },
  { to: '/#how-it-works', label: 'How It Works' },
  { to: '/#about', label: 'About' },
];

export default function Navbar({ appArea, menuOpen, onToggleMenu }) {
  const { user, logout } = useAuth();
  const { notifications } = useData();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const unread = user ? notifications.filter((n) => n.userId === user.id && !n.read).length : 0;

  useEffect(() => setOpen(false), [location]);

  const handleLogout = () => {
    // Leave the protected page first, otherwise its guard would redirect to /login.
    navigate('/', { flushSync: true });
    logout();
    toast.success('You have been signed out.');
  };

  const expanded = appArea ? menuOpen : open;

  return (
    <header className={styles.navbar}>
      <div className={appArea ? 'container-fluid px-3 px-lg-4' : 'container'}>
        <div className={styles.row}>
          <button
            type="button"
            className={`btn btn-light d-lg-none ${styles.toggle}`}
            onClick={appArea ? onToggleMenu : () => setOpen((v) => !v)}
            aria-label="Toggle navigation"
            aria-expanded={expanded}
          >
            {expanded ? <FiX /> : <FiMenu />}
          </button>
          <Logo to={appArea ? homePath(user) : '/'} />

          {!appArea && (
            <nav className={`${styles.links} ${open ? styles.open : ''}`} aria-label="Main">
              {publicLinks.map((link) => (
                <Link key={link.label} to={link.to} className={styles.link}>{link.label}</Link>
              ))}
              {!user && <Link to="/login" className={`${styles.link} d-lg-none`}>Login</Link>}
            </nav>
          )}

          <div className={styles.actions}>
            {user?.role === 'patient' && (
              <Link to="/notifications" className={`btn btn-light position-relative ${styles.bell}`} aria-label={`Notifications, ${unread} unread`}>
                <FiBell />
                {unread > 0 && <span className={styles.count}>{unread > 9 ? '9+' : unread}</span>}
              </Link>
            )}
            {!user && (
              <>
                <Link to="/login" className="btn btn-link d-none d-lg-inline-block">Login</Link>
                <Link to="/register" className="btn btn-primary">Get Started</Link>
              </>
            )}
            {user && !appArea && <Link to={homePath(user)} className="btn btn-primary">Dashboard</Link>}
            {user && appArea && (
              <>
                <Link to={homePath(user)} className={styles.user}>
                  <Avatar name={user.name} size={36} />
                  <span className="d-none d-md-block">
                    <span className={styles.name}>{user.name}</span>
                    <span className={styles.role}>{user.role === 'admin' ? 'Platform Admin' : user.role === 'receptionist' ? 'Clinic Receptionist' : 'Patient'}</span>
                  </span>
                </Link>
                <button type="button" className="btn btn-light" onClick={handleLogout} aria-label="Log out" title="Log out">
                  <FiLogOut />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
