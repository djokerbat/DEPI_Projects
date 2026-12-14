import { Link } from 'react-router-dom';
import { FiClock } from 'react-icons/fi';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import Panel from '../../components/common/Panel';
import PatientQueueCard from '../../components/queue/PatientQueueCard';
import usePatientData from '../../hooks/usePatientData';

export default function MyQueue() {
  const { queueEntries } = usePatientData();
  return (
    <>
      <PageHeader title="My Queue" subtitle="Updates when reception moves the queue (simulated in this browser)." />
      {queueEntries.length ? (
        <div className="row g-3">
          {queueEntries.map((entry) => <div className="col-xl-6" key={entry.id}><PatientQueueCard entry={entry} /></div>)}
        </div>
      ) : (
        <Panel>
          <EmptyState icon={FiClock} title="You have no queue number yet" message="A number is assigned once reception confirms your appointment.">
            <Link to="/my-appointments" className="btn btn-outline-primary">View my appointments</Link>
          </EmptyState>
        </Panel>
      )}
    </>
  );
}
