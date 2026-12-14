import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiEdit2, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi';
import Avatar from '../../components/common/Avatar';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import PageHeader from '../../components/common/PageHeader';
import Panel from '../../components/common/Panel';
import { workingDaysLabel } from '../../components/doctors/DoctorCard';
import DoctorForm from '../../components/doctors/DoctorForm';
import useData from '../../hooks/useData';
import { isUpcoming } from '../../utils/appointments';

export default function AdminDoctors() {
  const { doctors, clinics = [], appointments, saveDoctor, deleteDoctor } = useData();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new doctor
  const [removing, setRemoving] = useState(null);

  const term = search.trim().toLowerCase();
  const list = doctors.filter((d) => `${d.name} ${d.specialty}`.toLowerCase().includes(term));
  const affected = removing ? appointments.filter((a) => a.doctorId === removing.id && isUpcoming(a)).length : 0;

  const save = (doctor) => {
    saveDoctor(doctor);
    toast.success(doctor.id ? 'Doctor updated.' : 'Doctor added.');
    setEditing(null);
  };

  return (
    <>
      <PageHeader title="Manage Doctors" subtitle={`${doctors.length} doctors`}>
        <button type="button" className="btn btn-primary" onClick={() => setEditing({})}><FiPlus aria-hidden="true" /> Add doctor</button>
      </PageHeader>
      <input type="search" className="form-control mb-3" placeholder="Search doctors" aria-label="Search doctors" value={search} onChange={(e) => setSearch(e.target.value)} />
      <Panel flush>
        {list.length ? (
          <table className="table table-stack">
            <thead><tr><th>Doctor</th><th>Experience</th><th>Fee</th><th>Working days</th><th>Availability</th><th className="text-end">Actions</th></tr></thead>
            <tbody>
              {list.map((d) => (
                <tr key={d.id}>
                  <td data-label="Doctor">
                    <div className="d-flex align-items-center gap-2 text-start">
                      <Avatar name={d.name} src={d.photo} />
                      <div><div className="fw-semibold">{d.name}</div><div className="small text-muted">{d.specialty}</div><div className="small text-muted">{clinics.find(c => c.id === d.clinicId)?.name || 'Unassigned'}</div></div>
                    </div>
                  </td>
                  <td data-label="Experience">{d.experience} yrs</td>
                  <td data-label="Fee">{d.fee} EGP</td>
                  <td data-label="Days" className="small">{workingDaysLabel(d)}</td>
                  <td data-label="Availability">
                    <div className="form-check form-switch d-inline-block">
                      <input type="checkbox" role="switch" className="form-check-input" checked={d.available} aria-label={`Availability of ${d.name}`}
                        onChange={() => { saveDoctor({ ...d, available: !d.available }); toast.success('Availability updated.'); }} />
                    </div>
                  </td>
                  <td data-label="Actions">
                    <div className="d-flex gap-2 justify-content-end">
                      <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setEditing(d)} aria-label={`Edit ${d.name}`}><FiEdit2 /></button>
                      <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setRemoving(d)} aria-label={`Delete ${d.name}`}><FiTrash2 /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <EmptyState icon={FiSearch} title="No doctors found" />}
      </Panel>

      {editing && (
        <Modal
          size="lg"
          title={editing.id ? 'Edit doctor' : 'Add doctor'}
          onClose={() => setEditing(null)}
          footer={(
            <>
              <button type="button" className="btn btn-light" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" form="doctor-form" className="btn btn-primary">Save doctor</button>
            </>
          )}
        >
          <DoctorForm formId="doctor-form" doctor={editing.id ? editing : null} onSubmit={save} />
        </Modal>
      )}
      {removing && (
        <ConfirmDialog
          title="Delete doctor"
          message={`Delete ${removing.name}? ${affected ? `${affected} upcoming appointment(s) will be cancelled and the patients notified.` : 'This cannot be undone.'}`}
          confirmLabel="Delete"
          onConfirm={() => { deleteDoctor(removing.id); toast.success('Doctor deleted.'); }}
          onClose={() => setRemoving(null)}
        />
      )}
    </>
  );
}
