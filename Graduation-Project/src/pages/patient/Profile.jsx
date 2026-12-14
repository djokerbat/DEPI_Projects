import toast from 'react-hot-toast';
import Avatar from '../../components/common/Avatar';
import FormField from '../../components/common/FormField';
import PageHeader from '../../components/common/PageHeader';
import Panel from '../../components/common/Panel';
import useAuth from '../../hooks/useAuth';
import useData from '../../hooks/useData';
import useForm from '../../hooks/useForm';
import { todayISO } from '../../utils/dates';
import { cleanErrors, validateName, validatePhone } from '../../utils/validators';

const validate = (v) => cleanErrors({
  name: validateName(v.name),
  phone: validatePhone(v.phone),
  dob: v.dob && v.dob > todayISO() ? 'Date of birth cannot be in the future.' : '',
});

const pick = ({ name = '', phone = '', dob = '', gender = '', bloodType = '', address = '' }) => ({ name, phone, dob, gender, bloodType, address });

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const { renamePatient } = useData();
  const { values, errors, setValues, setErrors, handleChange, handleSubmit } = useForm(pick(user), validate);

  const save = handleSubmit((form) => {
    const changes = { ...form, name: form.name.trim(), phone: form.phone.trim() };
    updateProfile(changes);
    renamePatient({ id: user.id, name: changes.name });
    setValues(changes);
    toast.success('Profile updated.');
  });

  const field = (name, label, props) => (
    <FormField className="col-md-6" label={label} name={name} value={values[name]} onChange={handleChange} error={errors[name]} {...props} />
  );

  return (
    <>
      <PageHeader title="Profile" subtitle="Your personal information." />
      <div className="row g-3">
        <div className="col-lg-4">
          <Panel>
            <div className="text-center">
              <Avatar name={user.name} size={96} />
              <h2 className="h5 mt-3 mb-1">{user.name}</h2>
              <p className="text-muted mb-1 text-break">{user.email}</p>
              <p className="text-muted mb-0">{user.phone}</p>
            </div>
          </Panel>
        </div>
        <div className="col-lg-8">
          <Panel title="Edit details">
            <form onSubmit={save} noValidate>
              <div className="row g-3">
                {field('name', 'Full name')}
                {field('phone', 'Phone number', { type: 'tel' })}
                {field('dob', 'Date of birth', { type: 'date', max: todayISO() })}
                <FormField className="col-md-6" label="Gender" name="gender" as="select" value={values.gender} onChange={handleChange}>
                  <option value="">Not specified</option><option>Female</option><option>Male</option>
                </FormField>
                <FormField className="col-md-6" label="Blood type" name="bloodType" as="select" value={values.bloodType} onChange={handleChange}>
                  <option value="">Unknown</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((t) => <option key={t}>{t}</option>)}
                </FormField>
                {field('address', 'Address')}
              </div>
              <div className="d-flex gap-2 mt-3">
                <button type="submit" className="btn btn-primary">Save changes</button>
                <button type="button" className="btn btn-light" onClick={() => { setValues(pick(user)); setErrors({}); }}>Reset</button>
              </div>
            </form>
          </Panel>
        </div>
      </div>
    </>
  );
}
