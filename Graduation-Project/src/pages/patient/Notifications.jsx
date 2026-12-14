import { FiBell } from 'react-icons/fi';
import toast from 'react-hot-toast';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import Panel from '../../components/common/Panel';
import NotificationList from '../../components/dashboard/NotificationList';
import useAuth from '../../hooks/useAuth';
import useData from '../../hooks/useData';
import usePatientData from '../../hooks/usePatientData';

export default function Notifications() {
  const { user } = useAuth();
  const { markAllRead } = useData();
  const { notifications } = usePatientData();
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <>
      <PageHeader title="Notifications" subtitle={`${unread} unread · simulated in-app messages`}>
        <button type="button" className="btn btn-outline-primary" disabled={!unread} onClick={() => { markAllRead(user.id); toast.success('All notifications marked as read.'); }}>
          Mark all as read
        </button>
      </PageHeader>
      <Panel flush>
        {notifications.length ? <NotificationList items={notifications} /> : <EmptyState icon={FiBell} title="No notifications yet" />}
      </Panel>
    </>
  );
}
