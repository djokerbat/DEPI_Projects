import { useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import AppointmentTable from '../../components/appointments/AppointmentTable';
import Avatar from '../../components/common/Avatar';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import PageHeader from '../../components/common/PageHeader';
import Panel from '../../components/common/Panel';
import useAuth from '../../hooks/useAuth';
import useData from '../../hooks/useData';
import { formatDate, sortByDateTime } from '../../utils/dates';

export default function AdminPatients() {
  const { patients } = useAuth();
  const { appointments } = useData();
  const [search, setSearch] = useState('');
  const [viewing, setViewing] = useState(null);

  const term = search.trim().toLowerCase();
  const list = patients.filter((p) => `${p.name} ${p.email} ${p.phone}`.toLowerCase().includes(term));
  const patient = patients.find((p) => p.id === viewing);
  const historyOf = (id) => appointments.filter((a) => a.patientId === id).sort(sortByDateTime).reverse();

  return (
    <>
      <PageHeader title="Patients" subtitle={`${patients.length} registered demo patients`} />
      <input type="search" className="form-control mb-3" placeholder="Search by name, email or phone" aria-label="Search patients" value={search} onChange={(e) => setSearch(e.target.value)} />
      <Panel flush>
        {list.length ? (
          <table className="table table-stack">
            <thead><tr><th>Patient</th><th>Phone</th><th>Appointments</th><th className="text-end">Actions</th></tr></thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id}>
                  <td data-label="Patient">
                    <div className="d-flex align-items-center gap-2 text-start">
                      <Avatar name={p.name} />
                      <div><div className="fw-semibold">{p.name}</div><div className="small text-muted text-break">{p.email}</div></div>
                    </div>
                  </td>
                  <td data-label="Phone">{p.phone}</td>
                  <td data-label="Appointments">{historyOf(p.id).length}</td>
                  <td data-label="Actions" className="text-end"><button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setViewing(p.id)}>View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <EmptyState icon={FiSearch} title="No patients found" />}
      </Panel>
      {patient && (
        <Modal size="lg" title={patient.name} onClose={() => setViewing(null)}>
          <dl className="row small">
            <dt className="col-sm-3">Email</dt><dd className="col-sm-9 text-break">{patient.email}</dd>
            <dt className="col-sm-3">Phone</dt><dd className="col-sm-9">{patient.phone}</dd>
            <dt className="col-sm-3">Gender</dt><dd className="col-sm-9">{patient.gender || 'Not specified'}</dd>
            <dt className="col-sm-3">Date of birth</dt><dd className="col-sm-9">{patient.dob ? formatDate(patient.dob) : 'Not specified'}</dd>
            <dt className="col-sm-3">Blood type</dt><dd className="col-sm-9">{patient.bloodType || 'Unknown'}</dd>
            <dt className="col-sm-3">Address</dt><dd className="col-sm-9">{patient.address || 'Not specified'}</dd>
          </dl>
          <h3 className="h6">Appointment history</h3>
          {historyOf(patient.id).length ? <AppointmentTable appointments={historyOf(patient.id)} /> : <EmptyState title="No appointments yet" />}
        </Modal>
      )}
    </>
  );
}
