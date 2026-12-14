import { Link } from 'react-router-dom';
import { FiBell, FiCalendar, FiCheckCircle, FiClock, FiPlusCircle, FiSearch } from 'react-icons/fi';
import EmptyState from '../../components/common/EmptyState';
import HealthTopics from '../../components/common/HealthTopics';
import PageHeader from '../../components/common/PageHeader';
import Panel from '../../components/common/Panel';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import NotificationList from '../../components/dashboard/NotificationList';
import useAuth from '../../hooks/useAuth';
import useData from '../../hooks/useData';
import usePatientData from '../../hooks/usePatientData';
import { formatDate, formatTime, todayISO } from '../../utils/dates';
import { getPatientPosition } from '../../utils/queue';

export default function Dashboard() {
  const { user } = useAuth();
  const { queue } = useData();
  const { appointments, upcoming, queueEntries, notifications } = usePatientData();
  const next = upcoming[0];
  const today = queueEntries.find((e) => e.date === todayISO() && e.status !== 'Completed');
  const position = today && getPatientPosition(queue, today);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <>
      <PageHeader title={`Welcome, ${user.name.split(' ')[0]}`} subtitle="Here is what is coming up.">
        <Link to="/book-appointment" className="btn btn-primary"><FiPlusCircle aria-hidden="true" /> Book appointment</Link>
        <Link to="/doctors" className="btn btn-outline-primary"><FiSearch aria-hidden="true" /> Find a doctor</Link>
        <Link to="/my-queue" className="btn btn-outline-primary"><FiClock aria-hidden="true" /> My queue</Link>
      </PageHeader>

      <div className="row g-3 mb-3">
        <div className="col-6 col-lg-4"><StatCard icon={FiCalendar} label="Upcoming appointments" value={upcoming.length} /></div>
        <div className="col-6 col-lg-4"><StatCard icon={FiCheckCircle} label="Completed visits" value={appointments.filter((a) => a.status === 'Completed').length} /></div>
        <div className="col-12 col-lg-4"><StatCard icon={FiBell} label="Unread notifications" value={unread} /></div>
      </div>

      <div className="row g-3">
        <div className="col-lg-6">
          <Panel title="Next appointment">
            {next ? (
              <>
                <div className="d-flex justify-content-between gap-2 align-items-start">
                  <div>
                    <div className="h5 mb-1">{next.doctorName}</div>
                    <div className="text-muted">{next.specialty}</div>
                  </div>
                  <StatusBadge status={next.status} />
                </div>
                <p className="fw-semibold mt-3">{formatDate(next.date)} · {formatTime(next.time)}</p>
                <Link to="/my-appointments" className="btn btn-sm btn-outline-primary">Manage appointments</Link>
              </>
            ) : (
              <EmptyState icon={FiCalendar} title="No upcoming appointment"><Link to="/book-appointment" className="btn btn-primary btn-sm">Book now</Link></EmptyState>
            )}
          </Panel>
        </div>
        <div className="col-lg-6">
          <Panel title="Current queue status">
            {today ? (
              <>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div><div className="small text-muted">Your number</div><div className="display-5 fw-bold text-primary">{today.queueNumber}</div></div>
                  <StatusBadge status={today.status} />
                </div>
                <p className="mb-3">
                  Now serving <strong>{position.current ? `#${position.current.queueNumber}` : '—'}</strong> · {position.ahead} ahead · about {position.estimatedWait} min
                </p>
                <Link to="/my-queue" className="btn btn-sm btn-primary">Track my queue</Link>
              </>
            ) : (
              <EmptyState icon={FiClock} title="You are not in a queue today" message="A queue number is assigned when reception confirms your appointment." />
            )}
          </Panel>
        </div>
        <div className="col-lg-6">
          <Panel title="Upcoming appointments" flush action={<Link to="/my-appointments" className="small fw-bold">View all</Link>}>
            {upcoming.length ? (
              <ul className="list-group list-group-flush">
                {upcoming.slice(0, 4).map((a) => (
                  <li key={a.id} className="list-group-item d-flex justify-content-between align-items-center gap-2 px-3 px-md-4 py-3">
                    <div><div className="fw-semibold">{a.doctorName}</div><div className="small text-muted">{formatDate(a.date)} · {formatTime(a.time)}</div></div>
                    <StatusBadge status={a.status} />
                  </li>
                ))}
              </ul>
            ) : <EmptyState title="Nothing scheduled yet" />}
          </Panel>
        </div>
        <div className="col-lg-6">
          <Panel title="Recent notifications" flush action={<Link to="/notifications" className="small fw-bold">View all</Link>}>
            {notifications.length ? <NotificationList items={notifications.slice(0, 3)} /> : <EmptyState icon={FiBell} title="No notifications yet" />}
          </Panel>
        </div>
        <div className="col-12">
          <Panel title="Preventive health topics"><HealthTopics columns="col-sm-6 col-xl-3" /></Panel>
        </div>
      </div>
    </>
  );
}
