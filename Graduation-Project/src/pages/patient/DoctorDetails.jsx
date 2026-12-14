import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiUserX, FiMapPin, FiPhone, FiNavigation } from 'react-icons/fi';
import TimeSlots from '../../components/appointments/TimeSlots';
import Avatar from '../../components/common/Avatar';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import Panel from '../../components/common/Panel';
import useData from '../../hooks/useData';
import { WEEKDAYS } from '../../utils/constants';
import { addDays, formatDate, todayISO } from '../../utils/dates';
import { getDaySlots, isBookableDate } from '../../utils/schedule';
import { mapsUrl } from '../../utils/location';

// Next dates (up to 3 weeks ahead) that still have a free slot.
const upcomingDates = (doctor, appointments) =>
  Array.from({ length: 21 }, (_, i) => addDays(todayISO(), i))
    .filter((d) => isBookableDate(doctor, d) && getDaySlots(doctor, d, appointments).some((s) => s.available))
    .slice(0, 6);

export default function DoctorDetails() {
  const { id } = useParams();
  const { doctors, appointments, clinics = [] } = useData();
  const [chosenDate, setDate] = useState('');
  const [time, setTime] = useState('');
  const doctor = doctors.find((d) => d.id === id);

  if (!doctor) {
    return (
      <EmptyState icon={FiUserX} title="Doctor not found"><Link to="/doctors" className="btn btn-primary">Back to doctors</Link></EmptyState>
    );
  }

  const clinic = clinics.find((item) => item.id === doctor.clinicId);
  const dates = upcomingDates(doctor, appointments);
  const date = dates.includes(chosenDate) ? chosenDate : dates[0] || '';
  const slots = getDaySlots(doctor, date, appointments);
  const bookingLink = `/book-appointment?doctor=${doctor.id}${date ? `&date=${date}` : ''}${time ? `&time=${time}` : ''}`;

  return (
    <>
      <Link to="/doctors" className="d-inline-flex align-items-center gap-1 mb-3 fw-semibold"><FiArrowLeft /> All doctors</Link>
      <PageHeader title={doctor.name} subtitle={doctor.specialty}>
        {doctor.available && <Link to={bookingLink} className="btn btn-primary">Book Appointment</Link>}
      </PageHeader>
      <div className="row g-3">
        <div className="col-lg-5">
          <Panel>
            <div className="text-center mb-3"><Avatar name={doctor.name} src={doctor.photo} size={160} /></div>
            <dl className="row small mb-3">
              <dt className="col-6">Specialty</dt><dd className="col-6">{doctor.specialty}</dd>
              <dt className="col-6">Experience</dt><dd className="col-6">{doctor.experience} years</dd>
              <dt className="col-6">Consultation fee</dt><dd className="col-6">{doctor.fee} EGP</dd>
              <dt className="col-6">Working days</dt><dd className="col-6">{doctor.workingDays.map((d) => WEEKDAYS[d]).join(', ')}</dd>
            </dl>
            {clinic && <div className="border-top pt-3 mt-3 mb-3"><h2 className="h6">Clinic / Medical Center</h2><div className="fw-semibold">{clinic.name}</div><div className="small text-muted mb-2"><FiMapPin className="me-1"/>{clinic.address}</div><div className="d-flex gap-2 flex-wrap"><a className="btn btn-sm btn-outline-primary" href={`tel:${clinic.phone}`}><FiPhone className="me-1"/>Call clinic</a><a className="btn btn-sm btn-outline-secondary" href={mapsUrl(clinic)} target="_blank" rel="noreferrer"><FiNavigation className="me-1"/>Directions</a></div><div className="small text-muted mt-2">{clinic.workingHours}</div></div>}
            <h2 className="h6">About</h2>
            <p className="text-muted mb-0">{doctor.bio}</p>
          </Panel>
        </div>
        <div className="col-lg-7">
          <Panel title="Available appointment slots">
            {!date ? (
              <EmptyState title="No open slots" message="This doctor is not accepting bookings at the moment." />
            ) : (
              <>
                <div className="d-flex flex-wrap gap-2 mb-3">
                  {dates.map((d) => (
                    <button key={d} type="button" className={`btn btn-sm ${d === date ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => { setDate(d); setTime(''); }}>
                      {formatDate(d, { weekday: 'short', day: 'numeric', month: 'short' })}
                    </button>
                  ))}
                </div>
                <TimeSlots slots={slots} selected={time} onSelect={setTime} />
                <Link to={bookingLink} className="btn btn-primary">{time ? 'Continue with this time' : 'Book Appointment'}</Link>
              </>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
