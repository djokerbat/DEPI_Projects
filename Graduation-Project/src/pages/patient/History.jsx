import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiFileText } from 'react-icons/fi';
import AppointmentDetails from '../../components/appointments/AppointmentDetails';
import AppointmentTable from '../../components/appointments/AppointmentTable';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import Panel from '../../components/common/Panel';
import usePatientData from '../../hooks/usePatientData';
import { isUpcoming } from '../../utils/appointments';

export default function History() {
  const { appointments } = usePatientData();
  const [viewing, setViewing] = useState(null);
  const past = appointments.filter((a) => !isUpcoming(a)).reverse();
  const details = past.find((a) => a.id === viewing);

  return (
    <>
      <PageHeader title="History" subtitle="Completed, cancelled and past appointments." />
      <Panel flush>
        {past.length ? (
          <AppointmentTable
            appointments={past}
            renderActions={(a) => (
              <>
                <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setViewing(a.id)}>Details</button>
                <Link to={`/doctors/${a.doctorId}`} className="btn btn-sm btn-light">Book again</Link>
              </>
            )}
          />
        ) : <EmptyState icon={FiFileText} title="No history yet" message="Your past visits will appear here." />}
      </Panel>
      {details && <AppointmentDetails appointment={details} onClose={() => setViewing(null)} />}
    </>
  );
}
