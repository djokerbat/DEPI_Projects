import { useState } from 'react';
import toast from 'react-hot-toast';
import AuthCard from './AuthCard';
import useData from '../../hooks/useData';
import { createId } from '../../utils/ids';

export default function JoinClinic() {
  const { joinRequests = [], submitJoinRequest } = useData();
  const [done, setDone] = useState(false);
  const submit = (e) => {
    e.preventDefault(); const f = new FormData(e.currentTarget); const v = Object.fromEntries(f.entries());
    if (joinRequests.some((r) => r.email.toLowerCase() === v.email.toLowerCase() && r.status === 'Pending')) { toast.error('A pending request already exists for this email.'); return; }
    submitJoinRequest({ ...v, id: createId('REQ'), status: 'Pending', submittedAt: new Date().toISOString() }); setDone(true); toast.success('Your request was submitted.');
  };
  return <AuthCard title="Join MediQueue" subtitle="Submit your clinic details for review by the MediQueue team.">
    {done ? <div className="alert alert-success">Your request has been submitted successfully. Our platform team will review it before the clinic becomes visible to patients.</div> : <form onSubmit={submit}>
      <label className="form-label">Clinic / Center name *</label><input className="form-control mb-3" name="name" required />
      <label className="form-label">Location type *</label><select className="form-select mb-3" name="type"><option>Private Clinic</option><option>Medical Center</option></select>
      <label className="form-label">Contact person *</label><input className="form-control mb-3" name="contactName" required />
      <label className="form-label">Email *</label><input className="form-control mb-3" type="email" name="email" required />
      <label className="form-label">Phone *</label><input className="form-control mb-3" name="phone" required />
      <label className="form-label">Full address *</label><textarea className="form-control mb-3" name="address" required rows="2" />
      <label className="form-label">City / Area *</label><input className="form-control mb-3" name="area" required />
      <label className="form-label">Receptionist account email (optional)</label><input className="form-control mb-3" type="email" name="receptionEmail" />
      <button className="btn btn-primary w-100">Submit join request</button>
    </form>}
  </AuthCard>;
}
