import { useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';

export default function PasswordField({ label, name, error, ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="mb-3">
      <label className="form-label" htmlFor={name}>{label}</label>
      <div className="input-group">
        <input id={name} name={name} type={visible ? 'text' : 'password'} className={`form-control ${error ? 'is-invalid' : ''}`} {...props} />
        <button type="button" className="btn btn-outline-secondary" onClick={() => setVisible((v) => !v)} aria-label={visible ? 'Hide password' : 'Show password'}>
          {visible ? <FiEyeOff /> : <FiEye />}
        </button>
      </div>
      {error && <div className="invalid-feedback d-block">{error}</div>}
    </div>
  );
}
