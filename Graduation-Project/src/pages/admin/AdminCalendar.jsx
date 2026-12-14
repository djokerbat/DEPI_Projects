import { useState } from 'react';
import AppointmentDetails from '../../components/appointments/AppointmentDetails';
import AppointmentsCalendar from '../../components/calendar/AppointmentsCalendar';
import PageHeader from '../../components/common/PageHeader';
import Panel from '../../components/common/Panel';
import StatusBadge from '../../components/common/StatusBadge';
import useAppointmentControls from '../../hooks/useAppointmentControls';
import useData from '../../hooks/useData';
import { APPOINTMENT_STATUSES } from '../../utils/constants';

export default function AdminCalendar() {
  const { appointments, doctors } = useData();
  const [doctorId, setDoctorId] = useState('');
  const [viewing, setViewing] = useState(null);
  const { renderActions, dialog, isConfirming } = useAppointmentControls();
  const list = appointments.filter((a) => !doctorId || a.doctorId === doctorId);
  const details = appointments.find((a) => a.id === viewing);

  return (
    <>
      <PageHeader title="Calendar" subtitle="Click an event to see its details.">
        <select className="form-select w-auto" aria-label="Filter calendar by doctor" value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
          <option value="">All doctors</option>
          {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </PageHeader>
      <div className="d-flex flex-wrap gap-2 mb-3">{APPOINTMENT_STATUSES.map((s) => <StatusBadge key={s} status={s} />)}</div>
      <Panel><AppointmentsCalendar appointments={list} onSelect={setViewing} /></Panel>
      {details && !isConfirming && <AppointmentDetails appointment={details} onClose={() => setViewing(null)} actions={renderActions(details)} />}
      {dialog}
    </>
  );
}
