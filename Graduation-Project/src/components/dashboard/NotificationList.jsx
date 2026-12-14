import { FiBell, FiCheck, FiClock, FiVolume2, FiXCircle } from 'react-icons/fi';
import useData from '../../hooks/useData';
import { formatDateTime } from '../../utils/dates';
import styles from './NotificationList.module.css';

const ICONS = { booked: FiBell, confirmed: FiCheck, cancelled: FiXCircle, approaching: FiClock, called: FiVolume2 };

export default function NotificationList({ items }) {
  const { markRead } = useData();
  return (
    <ul className="list-unstyled mb-0">
      {items.map((n) => {
        const Icon = ICONS[n.type] || FiBell;
        return (
          <li key={n.id} className={`${styles.item} ${n.read ? '' : styles.unread}`}>
            <span className={styles.icon}><Icon aria-hidden="true" /></span>
            <div className="flex-grow-1">
              <div className="fw-bold">{n.title}</div>
              <div className="small">{n.message}</div>
              <div className="small text-muted">{formatDateTime(n.createdAt)}</div>
            </div>
            {!n.read && <button type="button" className="btn btn-sm btn-link text-nowrap p-0" onClick={() => markRead(n.id)}>Mark as read</button>}
          </li>
        );
      })}
    </ul>
  );
}
