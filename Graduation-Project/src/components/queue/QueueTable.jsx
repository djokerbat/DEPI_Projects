import { formatTime } from '../../utils/dates';
import StatusBadge from '../common/StatusBadge';

export default function QueueTable({ entries, canManage, onSkip, onRecall }) {
  return (
    <table className="table table-stack">
      <thead>
        <tr><th>No.</th><th>Patient</th><th>Time</th><th>Appointment</th><th>Status</th><th className="text-end">Actions</th></tr>
      </thead>
      <tbody>
        {entries.map((e) => (
          <tr key={e.id}>
            <td data-label="No." className="fw-bold">#{e.queueNumber}</td>
            <td data-label="Patient">{e.patientName}</td>
            <td data-label="Time">{formatTime(e.time)}</td>
            <td data-label="Appointment" className="small text-muted">{e.appointmentId}</td>
            <td data-label="Status"><StatusBadge status={e.status} /></td>
            <td data-label="Actions" className="text-end">
              {canManage && e.status === 'Waiting' && <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => onSkip(e.id)}>Skip</button>}
              {canManage && e.status === 'Skipped' && <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => onRecall(e.id)}>Recall</button>}
              {!(canManage && ['Waiting', 'Skipped'].includes(e.status)) && <span className="text-muted">—</span>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
