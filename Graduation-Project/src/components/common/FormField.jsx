// Label + input/select/textarea + validation message.
export default function FormField({ label, name, error, as = 'input', children, className = 'mb-3', ...props }) {
  const Control = as;
  const base = as === 'select' ? 'form-select' : 'form-control';
  return (
    <div className={className}>
      <label className="form-label" htmlFor={name}>{label}</label>
      <Control
        id={name}
        name={name}
        className={`${base} ${error ? 'is-invalid' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        {...props}
      >
        {children}
      </Control>
      {error && <div id={`${name}-error`} className="invalid-feedback d-block">{error}</div>}
    </div>
  );
}
