import { Link } from 'react-router-dom';
import { FiBriefcase, FiCalendar } from 'react-icons/fi';
import { WEEKDAYS } from '../../utils/constants';
import Avatar from '../common/Avatar';
import styles from './DoctorCard.module.css';
import useData from '../../hooks/useData';

export const workingDaysLabel = (doctor) =>
  doctor.workingDays.length === 7 ? 'Every day' : doctor.workingDays.map((d) => WEEKDAYS[d].slice(0, 3)).join(', ');

export default function DoctorCard({ doctor }) {
  const { clinics = [] } = useData();
  const clinic = clinics.find((item) => item.id === doctor.clinicId);
  return (
    <article className={`mq-card ${styles.card}`}>
      <div className={styles.photo}>
        <Avatar name={doctor.name} src={doctor.photo} size="fill" className={styles.image} />
        <span className={`${styles.availability} ${doctor.available ? '' : styles.off}`}>
          {doctor.available ? 'Accepting bookings' : 'Unavailable'}
        </span>
      </div>
      <div className={styles.body}>
        <h3 className="h6 mb-0">{doctor.name}</h3>
        <p className={styles.specialty}>{doctor.specialty}</p>
        <p className={styles.meta}><FiBriefcase aria-hidden="true" /> {doctor.experience} years experience</p>
        <p className={styles.meta}><FiCalendar aria-hidden="true" /> {workingDaysLabel(doctor)}</p>
        {clinic && <p className={styles.meta}><span aria-hidden="true">⌖</span> {clinic.name}</p>}
        <div className={styles.footer}>
          <span><strong>{doctor.fee} EGP</strong> <span className="text-muted small">/ visit</span></span>
          <Link to={`/doctors/${doctor.id}`} className="btn btn-outline-primary btn-sm">View Profile</Link>
        </div>
      </div>
    </article>
  );
}
