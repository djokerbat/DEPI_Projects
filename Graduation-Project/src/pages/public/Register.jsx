import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import FormField from '../../components/common/FormField';
import PasswordField from '../../components/common/PasswordField';
import useAuth from '../../hooks/useAuth';
import useForm from '../../hooks/useForm';
import { cleanErrors, validateEmail, validateName, validatePassword, validatePhone } from '../../utils/validators';
import AuthCard from './AuthCard';

const EMPTY = { name: '', email: '', phone: '', password: '', confirm: '' };

const validate = (v) => cleanErrors({
  name: validateName(v.name),
  email: validateEmail(v.email),
  phone: validatePhone(v.phone),
  password: validatePassword(v.password),
  confirm: v.confirm && v.confirm === v.password ? '' : 'Passwords do not match.',
});

export default function Register() {
  const { register } = useAuth();
  const { state } = useLocation();
  const { values, errors, setErrors, handleChange, handleSubmit } = useForm(EMPTY, validate);

  const submit = handleSubmit((form) => {
    const result = register(form);
    if (result.error) {
      setErrors({ email: result.error });
      toast.error(result.error);
    } else toast.success('Account created. Welcome to MediQueue!');
  });

  const field = (name, label, type = 'text', autoComplete) => (
    <FormField label={label} name={name} type={type} autoComplete={autoComplete} value={values[name]} onChange={handleChange} error={errors[name]} />
  );

  return (
    <AuthCard title="Create account" subtitle="Register as a patient to start booking.">
      <form onSubmit={submit} noValidate>
        {field('name', 'Full name', 'text', 'name')}
        {field('email', 'Email', 'email', 'email')}
        {field('phone', 'Phone number', 'tel', 'tel')}
        <PasswordField label="Password" name="password" autoComplete="new-password" value={values.password} onChange={handleChange} error={errors.password} />
        <PasswordField label="Confirm password" name="confirm" autoComplete="new-password" value={values.confirm} onChange={handleChange} error={errors.confirm} />
        <button type="submit" className="btn btn-primary w-100">Create account</button>
      </form>
      <p className="text-center mt-3 mb-0">Already registered? <Link to="/login" state={state}>Login</Link></p>
    </AuthCard>
  );
}
