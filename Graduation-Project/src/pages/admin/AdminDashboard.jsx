import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiCalendar, FiCheckCircle, FiClock, FiUserCheck, FiUsers } from 'react-icons/fi';
import AppointmentTable from '../../components/appointments/AppointmentTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import Panel from '../../components/common/Panel';
import StatCard from '../../components/common/StatCard';
import useAuth from '../../hooks/useAuth';
import useData from '../../hooks/useData';
import { PERIODS } from '../../utils/constants';
import { formatDate, todayISO } from '../../utils/dates';
import { getQueueGroup, getQueueStats } from '../../utils/queue';

export default function AdminDashboard() {
  const { patients } = useAuth();
  const { doctors, clinics = [], appointments, queue, resetDemoData } = useData();
  const [confirmReset, setConfirmReset] = useState(false);
  const today = todayISO();
  const todays = appointments.filter((a) => a.date === today && a.status !== 'Cancelled');
  const pending = appointments.filter((a) => a.status === 'Pending' && a.date >= today).length;
  const recent = [...appointments].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id)).slice(0, 5);
  const groups = doctors.flatMap((doctor) =>
    Object.keys(PERIODS).map((period) => ({ doctor, period, entries: getQueueGroup(queue, doctor.id, today, period) })),
  ).filter((g) => g.entries.some((e) => e.status !== 'Cancelled'));

  return (
    <>
      <PageHeader title="Admin Dashboard" subtitle={formatDate(today, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}>
        <Link to="/admin/queue" className="btn btn-primary">Manage queue</Link>
        <Link to="/admin/appointments?status=Pending" className="btn btn-outline-primary">Review pending ({pending})</Link>
        <Link to="/admin/doctors" className="btn btn-outline-primary">Manage doctors</Link>
        <Link to="/admin/clinics" className="btn btn-outline-primary">Manage locations</Link>
        <button type="button" className="btn btn-light" onClick={() => setConfirmReset(true)}>Reset demo data</button>
      </PageHeader>

      <div className="row row-cols-2 row-cols-md-3 row-cols-xxl-5 g-3 mb-3">
        <div className="col"><StatCard icon={FiUsers} label="Total patients" value={patients.length} /></div>
        <div className="col"><StatCard icon={FiUserCheck} label="Total doctors" value={doctors.length} /></div>
        <div className="col"><StatCard icon={FiCalendar} label="Medical locations" value={clinics.length} /></div>
        <div className="col"><StatCard icon={FiCalendar} label="Today's appointments" value={todays.length} /></div>
        <div className="col"><StatCard icon={FiClock} label="Waiting patients" value={queue.filter((e) => e.date === today && e.status === 'Waiting').length} hint="Today" /></div>
        <div className="col"><StatCard icon={FiCheckCircle} label="Completed appointments" value={appointments.filter((a) => a.status === 'Completed').length} hint="All time" /></div>
      </div>

      <div className="row g-3">
        <div className="col-12">
          <Panel title="Queue overview (today)" flush action={<Link to="/admin/queue" className="small fw-bold">Open queue</Link>}>
            {groups.length ? (
              <ul className="list-group list-group-flush">
                {groups.map(({ doctor, period, entries }) => {
                  const stats = getQueueStats(entries);
                  return (
                    <li key={`${doctor.id}-${period}`} className="list-group-item d-flex flex-wrap justify-content-between align-items-center gap-2 px-3 px-md-4 py-3">
                      <div><div className="fw-semibold">{doctor.name}</div><div className="small text-muted">{PERIODS[period].label}</div></div>
                      <div className="small">Now serving <strong>{stats.current ? `#${stats.current.queueNumber}` : '—'}</strong> · {stats.waiting.length} waiting · {stats.completed}/{stats.total} done</div>
                      <Link to={`/admin/queue?doctor=${doctor.id}&period=${period}`} className="btn btn-sm btn-outline-primary">Open</Link>
                    </li>
                  );
                })}
              </ul>
            ) : <EmptyState icon={FiClock} title="No queues today" message="Confirm an appointment dated today to start a queue." />}
          </Panel>
        </div>
        <div className="col-12">
          <Panel title="Recent appointments" flush action={<Link to="/admin/appointments" className="small fw-bold">View all</Link>}>
            {recent.length ? <AppointmentTable appointments={recent} showPatient /> : <EmptyState title="No appointments yet" />}
          </Panel>
        </div>
      </div>
      {confirmReset && (
        <ConfirmDialog
          title="Reset demo data"
          message="Doctors, appointments, queues and notifications will be replaced with fresh sample data dated today. User accounts are kept."
          confirmLabel="Reset data"
          onConfirm={() => { resetDemoData(); toast.success('Demo data has been reset.'); }}
          onClose={() => setConfirmReset(false)}
        />
      )}
    </>
  );
}
