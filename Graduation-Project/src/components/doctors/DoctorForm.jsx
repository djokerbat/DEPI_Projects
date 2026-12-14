import useForm from '../../hooks/useForm';
import { PERIODS, SPECIALTIES, WEEKDAYS } from '../../utils/constants';
import { cleanErrors } from '../../utils/validators';
import FormField from '../common/FormField';
import useData from '../../hooks/useData';

const EMPTY = { name: '', specialty: '', clinicId: '', experience: '', fee: '', photo: '', bio: '', workingDays: [], periods: ['morning'], available: true };

const validate = (v) => cleanErrors({
  name: v.name.trim().length < 3 ? "Enter the doctor's name." : '',
  specialty: v.specialty ? '' : 'Choose a specialty.',
  clinicId: v.clinicId ? '' : 'Assign this doctor to a medical location.',
  experience: v.experience !== '' && Number(v.experience) >= 0 && Number(v.experience) <= 60 ? '' : 'Enter 0–60 years.',
  fee: Number(v.fee) > 0 ? '' : 'Enter a fee greater than 0.',
  photo: v.photo && !/^https?:\/\/\S+$/.test(v.photo) ? 'Use a full http(s) image address.' : '',
  bio: v.bio.trim().length < 20 ? 'Write at least 20 characters.' : '',
  workingDays: v.workingDays.length ? '' : 'Select at least one day.',
  periods: v.periods.length ? '' : 'Select at least one period.',
});

export default function DoctorForm({ formId, doctor, onSubmit }) {
  const { clinics = [], doctors = [] } = useData();
  const availableClinics = clinics.filter((clinic) => clinic.type !== 'Private Clinic' || !doctors.some((item) => item.clinicId === clinic.id && item.id !== doctor?.id));
  const { values, errors, setValues, handleChange, handleSubmit } = useForm(doctor || EMPTY, validate);

  const toggle = (field, item) => setValues((current) => ({
    ...current,
    [field]: current[field].includes(item) ? current[field].filter((x) => x !== item) : [...current[field], item].sort(),
  }));

  const checkbox = (field, item, label) => (
    <label key={item} className="form-check form-check-inline">
      <input type="checkbox" className="form-check-input" checked={values[field].includes(item)} onChange={() => toggle(field, item)} />
      <span className="form-check-label">{label}</span>
    </label>
  );

  const submit = handleSubmit((v) => onSubmit({ ...v, name: v.name.trim(), bio: v.bio.trim(), experience: Number(v.experience), fee: Number(v.fee) }));

  return (
    <form id={formId} onSubmit={submit} noValidate>
      <div className="row g-3">
        <FormField className="col-sm-6" label="Full name" name="name" placeholder="Dr. …" value={values.name} onChange={handleChange} error={errors.name} />
        <FormField className="col-sm-6" label="Medical location" name="clinicId" as="select" value={values.clinicId || ''} onChange={handleChange} error={errors.clinicId}>
          <option value="">Choose a clinic / center…</option>
          {availableClinics.map((clinic) => <option key={clinic.id} value={clinic.id}>{clinic.name} ({clinic.type})</option>)}
        </FormField>
        <div className="col-12 small text-muted mt-n2">A Private Clinic can be assigned to one doctor. Medical Centers can have multiple doctors.</div>
        <FormField className="col-sm-6" label="Specialty" name="specialty" as="select" value={values.specialty} onChange={handleChange} error={errors.specialty}>
          <option value="">Choose…</option>
          {SPECIALTIES.map((s) => <option key={s}>{s}</option>)}
        </FormField>
        <FormField className="col-sm-6" label="Experience (years)" name="experience" type="number" min="0" value={values.experience} onChange={handleChange} error={errors.experience} />
        <FormField className="col-sm-6" label="Consultation fee (EGP)" name="fee" type="number" min="1" value={values.fee} onChange={handleChange} error={errors.fee} />
        <FormField className="col-12" label="Photo URL (optional)" name="photo" value={values.photo} onChange={handleChange} error={errors.photo} />
        <FormField className="col-12" label="Biography" name="bio" as="textarea" rows="3" value={values.bio} onChange={handleChange} error={errors.bio} />
        <fieldset className="col-12">
          <legend className="form-label fs-6">Working days</legend>
          {WEEKDAYS.map((day, index) => checkbox('workingDays', index, day.slice(0, 3)))}
          {errors.workingDays && <div className="invalid-feedback d-block">{errors.workingDays}</div>}
        </fieldset>
        <fieldset className="col-12">
          <legend className="form-label fs-6">Working periods</legend>
          {Object.entries(PERIODS).map(([key, p]) => checkbox('periods', key, `${p.label} (${p.start}:00–${p.end}:00)`))}
          {errors.periods && <div className="invalid-feedback d-block">{errors.periods}</div>}
        </fieldset>
        <div className="col-12">
          <label className="form-check form-switch">
            <input type="checkbox" className="form-check-input" name="available" checked={values.available} onChange={handleChange} />
            <span className="form-check-label">Accepting new bookings</span>
          </label>
        </div>
      </div>
    </form>
  );
}
