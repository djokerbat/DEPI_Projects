import { formatDate, formatTime, todayISO } from '../../utils/dates';
import { getPatientPosition } from '../../utils/queue';
import useData from '../../hooks/useData';
import StatusBadge from '../common/StatusBadge';
import QueueProgress from './QueueProgress';
import styles from './PatientQueueCard.module.css';

const MESSAGES = {
  Called: "It's your turn. Please go to the consultation room.",
  'In Progress': 'Your consultation is in progress.',
  Completed: 'Your visit is complete. We wish you good health.',
  Skipped: 'You were skipped. Please speak to reception to be recalled.',
};

export default function PatientQueueCard({ entry }) {
  const { queue, doctors } = useData();
  const { ahead, current, estimatedWait, progress } = getPatientPosition(queue, entry);
  const doctor = doctors.find((d) => d.id === entry.doctorId);
  const isToday = entry.date === todayISO();
  const waiting = entry.status === 'Waiting';

  return (
    <article className="mq-card overflow-hidden">
      <div className={styles.top}>
        <div>
          <div className={styles.caption}>Your queue number</div>
          <div className={styles.number}>{entry.queueNumber}</div>
        </div>
        <div className="text-end">
          <StatusBadge status={entry.status} />
          <div className="fw-bold mt-2">{doctor?.name}</div>
          <div className="small">{isToday ? 'Today' : formatDate(entry.date)} · {formatTime(entry.time)}</div>
        </div>
      </div>
      <div className="p-3 p-md-4">
        <div className="row g-3 text-center mb-3">
          <div className="col-4"><div className={styles.value}>{current ? `#${current.queueNumber}` : '—'}</div><div className={styles.label}>Now serving</div></div>
          <div className="col-4"><div className={styles.value}>{ahead}</div><div className={styles.label}>Ahead of you</div></div>
          <div className="col-4"><div className={styles.value}>{waiting && isToday ? `${estimatedWait} min` : '—'}</div><div className={styles.label}>Est. wait</div></div>
        </div>
        {isToday ? <QueueProgress value={progress} label="Your progress" /> : <p className="text-muted small mb-0">Live tracking starts on the day of your visit.</p>}
        {MESSAGES[entry.status] && <div className="alert alert-info mt-3 mb-0">{MESSAGES[entry.status]}</div>}
      </div>
    </article>
  );
}
