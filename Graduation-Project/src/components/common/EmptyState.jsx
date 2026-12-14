import { FiInbox } from 'react-icons/fi';
import styles from './EmptyState.module.css';

export default function EmptyState({ icon: Icon = FiInbox, title, message, children }) {
  return (
    <div className={styles.empty}>
      <span className={styles.icon}><Icon aria-hidden="true" /></span>
      <h2 className="h6 mb-1">{title}</h2>
      {message && <p className="text-muted small mb-0">{message}</p>}
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}
