import useDocumentTitle from '../../hooks/useDocumentTitle';
import styles from './Auth.module.css';

export default function AuthCard({ title, subtitle, children }) {
  useDocumentTitle(title);
  return (
    <div className={styles.wrapper}>
      <div className={`mq-card ${styles.card}`}>
        <h1 className="h3 mb-1">{title}</h1>
        <p className="text-muted">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}
