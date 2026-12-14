import { Link } from 'react-router-dom';
import { FiPlus } from 'react-icons/fi';
import styles from './Logo.module.css';

export default function Logo({ light = false, to = '/' }) {
  return (
    <Link to={to} className={`${styles.logo} ${light ? styles.light : ''}`}>
      <span className={styles.mark}><FiPlus aria-hidden="true" /></span>
      MediQueue
    </Link>
  );
}
