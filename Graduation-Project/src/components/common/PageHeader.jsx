import useDocumentTitle from '../../hooks/useDocumentTitle';
import styles from './PageHeader.module.css';

export default function PageHeader({ title, subtitle, children }) {
  useDocumentTitle(title);
  return (
    <header className={styles.header}>
      <div>
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className="text-muted mb-0">{subtitle}</p>}
      </div>
      {children && <div className="d-flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}
