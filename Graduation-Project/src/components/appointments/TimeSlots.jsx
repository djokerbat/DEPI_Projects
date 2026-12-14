import { PERIODS } from '../../utils/constants';
import { formatTime } from '../../utils/dates';
import styles from './TimeSlots.module.css';

export default function TimeSlots({ slots, selected, onSelect }) {
  return Object.entries(PERIODS).map(([key, period]) => {
    const list = slots.filter((s) => s.period === key);
    if (!list.length) return null;
    return (
      <div key={key} className="mb-3">
        <h3 className="small fw-bold text-muted">{period.label}</h3>
        <div className={styles.grid}>
          {list.map((slot) => (
            <button
              key={slot.time}
              type="button"
              disabled={!slot.available}
              aria-pressed={selected === slot.time}
              className={`${styles.slot} ${selected === slot.time ? styles.selected : ''}`}
              onClick={() => onSelect(slot.time)}
            >
              {formatTime(slot.time)}
            </button>
          ))}
        </div>
      </div>
    );
  });
}
