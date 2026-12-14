import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiCheckCircle, FiClock, FiUsers } from 'react-icons/fi';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import Panel from '../../components/common/Panel';
import StatCard from '../../components/common/StatCard';
import NowServing from '../../components/queue/NowServing';
import QueueProgress from '../../components/queue/QueueProgress';
import QueueTable from '../../components/queue/QueueTable';
import useData from '../../hooks/useData';
import { PERIODS } from '../../utils/constants';
import { todayISO } from '../../utils/dates';
import { getQueueGroup, getQueueStats } from '../../utils/queue';

export default function AdminQueue() {
  const data = useData();
  const { doctors, queue } = data;
  const [params] = useSearchParams();

  // Start on a queue that has patients today.
  const [selection, setSelection] = useState(() => {
    const open = queue.find((e) => e.date === todayISO() && ['Waiting', 'Called', 'In Progress'].includes(e.status));
    return {
      doctorId: params.get('doctor') || open?.doctorId || doctors[0]?.id || '',
      date: todayISO(),
      period: params.get('period') || open?.period || 'morning',
    };
  });
  const [skipping, setSkipping] = useState(null);

  const entries = getQueueGroup(queue, selection.doctorId, selection.date, selection.period);
  const stats = getQueueStats(entries);
  const canManage = selection.date === todayISO();
  const update = (name) => (e) => setSelection((s) => ({ ...s, [name]: e.target.value }));

  const run = (result, message) => (result.error ? toast.error(result.error) : toast.success(message));
  const handlers = {
    onCallNext: () => run(data.callNext(selection), 'Next patient called.'),
    onStart: (id) => run(data.startConsultation(id), 'Consultation started.'),
    onComplete: (id) => run(data.completeConsultation(id), 'Consultation completed.'),
    onRecall: (id) => run(data.recallPatient(id), 'Patient recalled.'),
    onSkip: (id) => setSkipping(id),
  };

  return (
    <>
      <PageHeader title="Queue Management" subtitle="One queue per doctor, date and working period." />
      <div className="row g-2 mb-3">
        <div className="col-md-5">
          <label className="form-label" htmlFor="q-doctor">Doctor</label>
          <select id="q-doctor" className="form-select" value={selection.doctorId} onChange={update('doctorId')}>
            {doctors.map((d) => <option key={d.id} value={d.id}>{d.name} · {d.specialty}</option>)}
          </select>
        </div>
        <div className="col-6 col-md-4">
          <label className="form-label" htmlFor="q-date">Date</label>
          <input id="q-date" type="date" className="form-control" value={selection.date} onChange={update('date')} />
        </div>
        <div className="col-6 col-md-3">
          <label className="form-label" htmlFor="q-period">Period</label>
          <select id="q-period" className="form-select" value={selection.period} onChange={update('period')}>
            {Object.entries(PERIODS).map(([key, p]) => <option key={key} value={key}>{p.label}</option>)}
          </select>
        </div>
      </div>
      {!canManage && <div className="alert alert-info">This queue is read-only. Only today's queue can be managed.</div>}

      <div className="row g-3 mb-3">
        <div className="col-lg-6">
          <NowServing current={stats.current} nextEntry={stats.waiting[0]} canManage={canManage} {...handlers} />
        </div>
        <div className="col-lg-6">
          <div className="row g-3">
            <div className="col-6"><StatCard icon={FiUsers} label="Total patients" value={stats.total} /></div>
            <div className="col-6"><StatCard icon={FiClock} label="Waiting patients" value={stats.waiting.length} /></div>
            <div className="col-6"><StatCard icon={FiClock} label="Estimated waiting time" value={`${stats.estimatedWait} min`} /></div>
            <div className="col-6"><StatCard icon={FiCheckCircle} label="Completed" value={stats.completed} /></div>
            <div className="col-12"><div className="mq-card p-3"><QueueProgress value={stats.progress} label="Queue progress" /></div></div>
          </div>
        </div>
      </div>

      <Panel title="Queue list" flush>
        {entries.length
          ? <QueueTable entries={entries} canManage={canManage} {...handlers} />
          : <EmptyState icon={FiUsers} title="No patients in this queue" message="Confirmed appointments appear here automatically." />}
      </Panel>
      {skipping && (
        <ConfirmDialog title="Skip patient" message="Skip this patient? You can recall them later." confirmLabel="Skip patient" onConfirm={() => run(data.skipPatient(skipping), 'Patient skipped.')} onClose={() => setSkipping(null)} />
      )}
    </>
  );
}
