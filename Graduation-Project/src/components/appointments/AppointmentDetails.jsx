import { formatDate, formatTime } from '../../utils/dates';
import useData from '../../hooks/useData';
import Modal from '../common/Modal';
import StatusBadge from '../common/StatusBadge';

export default function AppointmentDetails({ appointment, onClose, actions }) {
  const { queue } = useData();
  const entry = queue.find((e) => e.appointmentId === appointment.id);
  const rows = [
    ['Appointment ID', appointment.id],
    ['Patient', appointment.patientName],
    ['Doctor', `${appointment.doctorName} · ${appointment.specialty}`],
    ['Clinic / Center', appointment.clinicName || 'Not specified'],
    ['Date', formatDate(appointment.date)],
    ['Time', formatTime(appointment.time)],
    ['Fee', `${appointment.fee} EGP`],
    ['Reason', appointment.reason || 'Not provided'],
    ['Queue number', entry ? `#${entry.queueNumber} (${entry.status})` : 'Not assigned'],
  ];

  return (
    <Modal title="Appointment details" onClose={onClose} footer={actions}>
      <div className="mb-3"><StatusBadge status={appointment.status} /></div>
      <dl className="row mb-0">
        {rows.map(([label, value]) => (
          <div key={label} className="row g-0 mb-2">
            <dt className="col-5 text-muted fw-semibold small">{label}</dt>
            <dd className="col-7 mb-0 text-break">{value}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}
