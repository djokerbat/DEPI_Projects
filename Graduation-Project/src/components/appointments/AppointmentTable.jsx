import { formatDate, formatTime } from '../../utils/dates';
import StatusBadge from '../common/StatusBadge';

export default function AppointmentTable({ appointments, showPatient = false, renderActions }) {
  return (
    <div className="table-responsive">
      <table className="table table-stack">
        <thead>
          <tr>
            <th>ID</th>
            {showPatient && <th>Patient</th>}
            <th>Doctor</th>
            <th>Date &amp; time</th>
            <th>Status</th>
            {renderActions && <th className="text-end">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {appointments.map((a) => (
            <tr key={a.id}>
              <td data-label="ID" className="small text-muted text-nowrap">{a.id}</td>
              {showPatient && <td data-label="Patient" className="fw-semibold">{a.patientName}</td>}
              <td data-label="Doctor">
                <div>
                  <div className="fw-semibold">{a.doctorName}</div>
                  <div className="small text-muted">{a.specialty}</div>
                  {a.clinicName && <div className="small text-muted">{a.clinicName}</div>}
                </div>
              </td>
              <td data-label="Date">
                <div>
                  <div className="text-nowrap">{formatDate(a.date)}</div>
                  <div className="small text-muted">{formatTime(a.time)}</div>
                </div>
              </td>
              <td data-label="Status"><StatusBadge status={a.status} /></td>
              {renderActions && (
                <td data-label="Actions">
                  <div className="d-flex gap-2 justify-content-end flex-wrap">{renderActions(a)}</div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
