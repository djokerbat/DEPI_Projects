import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import FormField from '../../components/common/FormField';
import PasswordField from '../../components/common/PasswordField';
import useAuth from '../../hooks/useAuth';
import useForm from '../../hooks/useForm';
import { cleanErrors, validateEmail } from '../../utils/validators';
import AuthCard from './AuthCard';
import styles from './Auth.module.css';

const validate = (v) => cleanErrors({ email: validateEmail(v.email), password: v.password ? '' : 'Enter your password.' });

export default function Login() {
  const { login } = useAuth();
  const { state } = useLocation();
  const { values, errors, setValues, setErrors, handleChange, handleSubmit } = useForm({ email: '', password: '', remember: true }, validate);
  const [failure, setFailure] = useState('');

  // GuestRoutes redirects to the right page as soon as the user is set.
  const submit = handleSubmit(({ email, password, remember }) => {
    const result = login(email, password, remember);
    setFailure(result.error || '');
    if (result.error) toast.error(result.error);
    else toast.success(`Welcome back, ${result.user.name}!`);
  });

  const fill = (email) => {
    setValues((v) => ({ ...v, email, password: '123456' }));
    setErrors({});
    setFailure('');
  };

  return (
    <AuthCard title="Login" subtitle="Sign in to access your MediQueue workspace.">
      {state?.from && <div className="alert alert-warning py-2">Please sign in to continue.</div>}
      {failure && <div className="alert alert-danger py-2" role="alert">{failure}</div>}
      <form onSubmit={submit} noValidate>
        <FormField label="Email" name="email" type="email" autoComplete="email" value={values.email} onChange={handleChange} error={errors.email} />
        <PasswordField label="Password" name="password" autoComplete="current-password" value={values.password} onChange={handleChange} error={errors.password} />
        <label className="form-check mb-3">
          <input type="checkbox" className="form-check-input" name="remember" checked={values.remember} onChange={handleChange} />
          <span className="form-check-label">Remember me</span>
        </label>
        <button type="submit" className="btn btn-primary w-100">Login</button>
      </form>
      <p className="text-center mt-3 mb-0">New here? <Link to="/register" state={state}>Create an account</Link></p>
      <div className={styles.demo}>
        <strong>Demo accounts</strong> (password 123456)
        <div className="d-flex flex-wrap gap-2 mt-2">
          <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => fill('patient@mediqueue.demo')}>Use patient account</button>
          <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => fill('admin@mediqueue.demo')}>Platform Admin</button>
          <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => fill('reception@mediqueue.demo')}>Receptionist</button>
        </div>
        <p className="text-muted mb-0 mt-2">Demo authentication only, not secure for real use.</p>
      </div>
    </AuthCard>
  );
}
