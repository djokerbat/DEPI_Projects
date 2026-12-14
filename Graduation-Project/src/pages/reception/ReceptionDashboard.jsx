import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import Panel from '../../components/common/Panel';
import useAuth from '../../hooks/useAuth';
import useData from '../../hooks/useData';
import { FiCalendar, FiClock, FiUsers } from 'react-icons/fi';
import { todayISO } from '../../utils/dates';
export default function ReceptionDashboard(){const {user}=useAuth();const {clinics,appointments,queue}=useData();const clinic=clinics.find(c=>c.id===user.clinicId);const mine=appointments.filter(a=>a.clinicId===user.clinicId);const today=mine.filter(a=>a.date===todayISO());const waiting=queue.filter(q=>q.date===todayISO()&&mine.some(a=>a.id===q.appointmentId)&&['Waiting','Called','In Progress'].includes(q.status));return <><PageHeader title="Reception Dashboard" subtitle={`Daily operations for ${clinic?.name||'your clinic'}.`}/><div className="row g-3"><div className="col-md-4"><StatCard icon={FiCalendar} label="Today's appointments" value={today.length}/></div><div className="col-md-4"><StatCard icon={FiClock} label="Patients in queue" value={waiting.length}/></div><div className="col-md-4"><StatCard icon={FiUsers} label="Total clinic bookings" value={mine.length}/></div></div><Panel title="Your clinic"><h5>{clinic?.name||'Clinic not assigned'}</h5><p className="text-muted mb-0">{clinic?.address}</p><p className="small mt-2 mb-0">You can manage appointments and queue entries for this clinic only.</p></Panel></>}
