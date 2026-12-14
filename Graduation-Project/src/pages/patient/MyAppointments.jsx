import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiCalendar } from 'react-icons/fi';
import AppointmentDetails from '../../components/appointments/AppointmentDetails';
import AppointmentTable from '../../components/appointments/AppointmentTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import Panel from '../../components/common/Panel';
import useData from '../../hooks/useData';
import usePatientData from '../../hooks/usePatientData';
import { canCancel, isUpcoming } from '../../utils/appointments';
import { APPOINTMENT_STATUSES } from '../../utils/constants';

const TABS = {
  all: { label: 'All', match: () => true },
  upcoming: { label: 'Upcoming', match: isUpcoming },
  past: { label: 'Past', match: (a) => !isUpcoming(a) },
};

export default function MyAppointments() {
  const { queue, cancelAppointment } = useData();
  const { appointments } = usePatientData();
  const [tab, setTab] = useState('all');
  const [status, setStatus] = useState('');
  const [viewing, setViewing] = useState(null);
  const [cancelling, setCancelling] = useState(null);

  const list = appointments.filter((a) => TABS[tab].match(a) && (!status || a.status === status));
  const details = appointments.find((a) => a.id === viewing);

  const cancel = () => {
    const result = cancelAppointment(cancelling);
    if (result.error) toast.error(result.error);
    else toast.success('Appointment cancelled.');
  };

  return (
    <>
      <PageHeader title="My Appointments" subtitle="View, filter and manage your visits.">
        <Link to="/book-appointment" className="btn btn-primary">Book appointment</Link>
      </PageHeader>
      <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
        <div className="btn-group" role="group" aria-label="Time filter">
          {Object.entries(TABS).map(([key, t]) => (
            <button key={key} type="button" className={`btn ${tab === key ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setTab(key)}>{t.label}</button>
          ))}
        </div>
        <select className="form-select w-auto" aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {APPOINTMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <Panel flush>
        {list.length ? (
          <AppointmentTable
            appointments={list}
            renderActions={(a) => (
              <>
                <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setViewing(a.id)}>Details</button>
                {canCancel(a, queue) && <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setCancelling(a.id)}>Cancel</button>}
              </>
            )}
          />
        ) : (
          <EmptyState icon={FiCalendar} title="No appointments here" message={appointments.length ? 'Try a different filter.' : 'Book your first visit to see it here.'} />
        )}
      </Panel>
      {details && <AppointmentDetails appointment={details} onClose={() => setViewing(null)} />}
      {cancelling && (
        <ConfirmDialog title="Cancel appointment" message="Do you want to cancel this appointment? The time slot will be released." confirmLabel="Cancel appointment" onConfirm={cancel} onClose={() => setCancelling(null)} />
      )}
    </>
  );
}
