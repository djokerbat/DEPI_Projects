import styles from './StatCard.module.css';

export default function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <div className={`mq-card ${styles.card}`}>
      <span className={styles.icon}><Icon aria-hidden="true" /></span>
      <div>
        <div className={styles.value}>{value}</div>
        <div className="text-muted small">{label}</div>
        {hint && <div className={styles.hint}>{hint}</div>}
      </div>
    </div>
  );
}
