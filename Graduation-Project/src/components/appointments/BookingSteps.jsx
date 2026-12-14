import { FiCheck } from 'react-icons/fi';
import styles from './BookingSteps.module.css';

export default function BookingSteps({ steps, current }) {
  return (
    <ol className={styles.steps}>
      {steps.map((label, index) => (
        <li key={label} className={`${styles.step} ${index === current ? styles.active : ''} ${index < current ? styles.done : ''}`} aria-current={index === current ? 'step' : undefined}>
          <span className={styles.number}>{index < current ? <FiCheck /> : index + 1}</span>
          <span className={styles.label}>{label}</span>
        </li>
      ))}
    </ol>
  );
}
