import { useState } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import Panel from '../../components/common/Panel';
import useData from '../../hooks/useData';
import useAuth from '../../hooks/useAuth';

export default function JoinRequests() {
 const { joinRequests=[], reviewJoinRequest } = useData(); const { createReceptionist } = useAuth(); const [selected,setSelected]=useState(null);
 const decide=(request,approved)=>{ let receptionistEmail=request.receptionEmail || request.email; let clinicId='CLN-'+Date.now();
  if(approved){ const clinic={id:clinicId,name:request.name,type:request.type,area:request.area,address:request.address,city:request.area,phone:request.phone,whatsapp:'',email:request.email,latitude:30.0444,longitude:31.2357,workingHours:'Contact clinic for working hours',workingDays:['Saturday','Sunday','Monday','Tuesday','Wednesday','Thursday'],openingTime:'09:00',closingTime:'17:00',description:'Approved clinic partner.'};
   const result=reviewJoinRequest({id:request.id,status:'Approved',clinic}); if(result?.error){toast.error(result.error);return;}
   const account=createReceptionist({name:`${request.name} Reception`,email:receptionistEmail,phone:request.phone,password:'123456',clinicId}); if(account.error) toast.error(`Clinic approved, but receptionist account was not created: ${account.error}`); else toast.success('Clinic approved and receptionist account created. Temporary password: 123456.');
  } else {reviewJoinRequest({id:request.id,status:'Rejected'});toast.success('Request rejected.');} setSelected(null);
 };
 return <><PageHeader title="Clinic Join Requests" subtitle="Review applications before making clinics visible to patients."/><div className="row g-3">{joinRequests.length?joinRequests.slice().reverse().map(r=><div className="col-lg-6" key={r.id}><Panel><div className="d-flex justify-content-between"><div><span className={`badge ${r.status==='Pending'?'text-bg-warning':r.status==='Approved'?'text-bg-success':'text-bg-secondary'}`}>{r.status}</span><h5 className="mt-2">{r.name}</h5><p className="text-muted small mb-1">{r.type} · {r.area}</p><p className="small mb-1">{r.contactName} · {r.phone}</p><p className="small mb-2">{r.email}</p></div><div className="d-flex flex-column gap-2">{r.status==='Pending'&&<><button className="btn btn-sm btn-success" onClick={()=>decide(r,true)}>Approve</button><button className="btn btn-sm btn-outline-danger" onClick={()=>decide(r,false)}>Reject</button></>}</div></div><button className="btn btn-link btn-sm p-0" onClick={()=>setSelected(selected===r.id?null:r.id)}> {selected===r.id?'Hide details':'View details'}</button>{selected===r.id&&<div className="alert alert-light mt-2 mb-0">Address: {r.address}<br/>Reception email: {r.receptionEmail||r.email}<br/>Submitted: {new Date(r.submittedAt).toLocaleString()}</div>}</Panel></div>):<div className="col-12"><Panel><p className="text-muted mb-0">No clinic join requests yet. New applications will appear here.</p></Panel></div>}</div></>;
}
