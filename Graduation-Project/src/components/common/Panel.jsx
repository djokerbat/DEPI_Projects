export default function Panel({ title, action, children, flush = false, className = '' }) {
  return (
    <section className={`mq-card h-100 overflow-hidden ${className}`}>
      {title && (
        <div className="d-flex justify-content-between align-items-center gap-2 px-3 px-md-4 py-3 border-bottom">
          <h2 className="h6 mb-0">{title}</h2>
          {action}
        </div>
      )}
      <div className={flush ? '' : 'p-3 p-md-4'}>{children}</div>
    </section>
  );
}
