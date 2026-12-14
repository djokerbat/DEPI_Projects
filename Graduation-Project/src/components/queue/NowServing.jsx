import { formatTime } from '../../utils/dates';
import StatusBadge from '../common/StatusBadge';
import styles from './NowServing.module.css';

export default function NowServing({ current, nextEntry, canManage, onCallNext, onStart, onComplete, onSkip, onRecall }) {
  return (
    <section className={styles.panel} aria-live="polite">
      <div className={styles.caption}>Now Serving</div>
      {current ? (
        <>
          <div className={styles.number}>#{current.queueNumber}</div>
          <div className="h4 mb-1">{current.patientName}</div>
          <div className="mb-2">Scheduled {formatTime(current.time)}</div>
          <StatusBadge status={current.status} />
        </>
      ) : (
        <>
          <div className={styles.number}>—</div>
          <p className="mb-0">{nextEntry ? `Next: #${nextEntry.queueNumber} ${nextEntry.patientName}` : 'No patients waiting.'}</p>
        </>
      )}

      {canManage && (
        <div className={styles.actions}>
          {!current && <button type="button" className="btn btn-accent" onClick={onCallNext} disabled={!nextEntry}>Call Next</button>}
          {current?.status === 'Called' && (
            <>
              <button type="button" className="btn btn-accent" onClick={() => onStart(current.id)}>Start Consultation</button>
              <button type="button" className="btn btn-outline-light" onClick={() => onRecall(current.id)}>Recall Patient</button>
              <button type="button" className="btn btn-outline-light" onClick={() => onSkip(current.id)}>Skip Patient</button>
            </>
          )}
          {current?.status === 'In Progress' && <button type="button" className="btn btn-accent" onClick={() => onComplete(current.id)}>Complete Consultation</button>}
        </div>
      )}
    </section>
  );
}
