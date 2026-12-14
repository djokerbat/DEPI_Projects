import { useState } from 'react';
import toast from 'react-hot-toast';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { todayISO } from '../utils/dates';
import useData from './useData';

// Admin confirm / cancel buttons shared by the appointments list and the calendar.
export default function useAppointmentControls() {
  const { confirmAppointment, cancelAppointment } = useData();
  const [cancelling, setCancelling] = useState(null);

  const report = (result, message) => (result.error ? toast.error(result.error) : toast.success(message));

  const renderActions = (a) => (
    <>
      {a.status === 'Pending' && a.date >= todayISO() && (
        <button type="button" className="btn btn-sm btn-primary" onClick={() => report(confirmAppointment(a.id), 'Appointment confirmed.')}>Confirm</button>
      )}
      {['Pending', 'Confirmed'].includes(a.status) && (
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setCancelling(a)}>Cancel</button>
      )}
    </>
  );

  const dialog = cancelling && (
    <ConfirmDialog
      title="Cancel appointment"
      message={`Cancel ${cancelling.patientName}'s appointment with ${cancelling.doctorName}?`}
      confirmLabel="Cancel appointment"
      onConfirm={() => report(cancelAppointment(cancelling.id), 'Appointment cancelled.')}
      onClose={() => setCancelling(null)}
    />
  );

  return { renderActions, dialog, isConfirming: Boolean(cancelling) };
}
