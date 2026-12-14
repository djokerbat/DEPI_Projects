import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import AppointmentDetails from '../../components/appointments/AppointmentDetails';
import AppointmentTable from '../../components/appointments/AppointmentTable';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import Panel from '../../components/common/Panel';
import useData from '../../hooks/useData';
import useAppointmentControls from '../../hooks/useAppointmentControls';
import { APPOINTMENT_STATUSES } from '../../utils/constants';
import { sortByDateTime } from '../../utils/dates';

export default function AdminAppointments() {
  const { appointments, doctors } = useData();
  const [params] = useSearchParams();
  const [filters, setFilters] = useState({ search: '', doctor: '', date: '', status: params.get('status') || '' });
  const [viewing, setViewing] = useState(null);
  const { renderActions, dialog } = useAppointmentControls();

  const term = filters.search.trim().toLowerCase();
  const list = appointments
    .filter((a) =>
      (!term || `${a.id} ${a.patientName} ${a.doctorName}`.toLowerCase().includes(term)) &&
      (!filters.doctor || a.doctorId === filters.doctor) &&
      (!filters.date || a.date === filters.date) &&
      (!filters.status || a.status === filters.status))
    .sort(sortByDateTime)
    .reverse();
  const details = appointments.find((a) => a.id === viewing);
  const update = (name) => (e) => setFilters((f) => ({ ...f, [name]: e.target.value }));

  return (
    <>
      <PageHeader title="Appointments" subtitle={`${list.length} of ${appointments.length} appointments`} />
      <div className="row g-2 mb-3">
        <div className="col-12 col-lg-4"><input type="search" className="form-control" placeholder="Search patient, doctor or ID" aria-label="Search appointments" value={filters.search} onChange={update('search')} /></div>
        <div className="col-sm-4 col-lg-3">
          <select className="form-select" aria-label="Filter by doctor" value={filters.doctor} onChange={update('doctor')}>
            <option value="">All doctors</option>
            {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
        <div className="col-sm-4 col-lg-2"><input type="date" className="form-control" aria-label="Filter by date" value={filters.date} onChange={update('date')} /></div>
        <div className="col-sm-4 col-lg-2">
          <select className="form-select" aria-label="Filter by status" value={filters.status} onChange={update('status')}>
            <option value="">All statuses</option>
            {APPOINTMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="col-lg-1 d-grid"><button type="button" className="btn btn-light" onClick={() => setFilters({ search: '', doctor: '', date: '', status: '' })}>Clear</button></div>
      </div>
      <Panel flush>
        {list.length ? (
          <AppointmentTable
            appointments={list}
            showPatient
            renderActions={(a) => (
              <>
                <button type="button" className="btn btn-sm btn-light" onClick={() => setViewing(a.id)}>Details</button>
                {renderActions(a)}
              </>
            )}
          />
        ) : <EmptyState icon={FiSearch} title="No appointments match these filters" />}
      </Panel>
      {details && <AppointmentDetails appointment={details} onClose={() => setViewing(null)} />}
      {dialog}
    </>
  );
}
