import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Modal from '../../components/common/Modal';
import PageHeader from '../../components/common/PageHeader';
import Panel from '../../components/common/Panel';
import useData from '../../hooks/useData';

const EMPTY={name:'',type:'Medical Center',area:'',address:'',city:'Cairo',phone:'',whatsapp:'',email:'',website:'',facebook:'',instagram:'',latitude:'30.0444',longitude:'31.2357',workingHours:'Saturday–Thursday, 9:00 AM–9:00 PM',workingDays:['Saturday','Sunday','Monday','Tuesday','Wednesday','Thursday'],openingTime:'09:00',closingTime:'21:00',description:''};
const DAYS=['Saturday','Sunday','Monday','Tuesday','Wednesday','Thursday','Friday'];
export default function AdminClinics(){
 const {clinics=[],doctors=[],saveClinic,deleteClinic}=useData(); const [editing,setEditing]=useState(null); const [removing,setRemoving]=useState(null);
 const doctorCount=useMemo(()=>Object.fromEntries(clinics.map(c=>[c.id,doctors.filter(d=>d.clinicId===c.id).length])),[clinics,doctors]);
 const save=(e)=>{e.preventDefault();const fd=new FormData(e.currentTarget);const v=Object.fromEntries(fd.entries());const workingDays=DAYS.filter(d=>fd.getAll('workingDays').includes(d));if(!v.name.trim()||!v.address.trim()||!v.phone.trim()||!v.latitude||!v.longitude||!workingDays.length){toast.error('Please complete the required fields and select working days.');return;}saveClinic({...editing,...v,workingDays,latitude:Number(v.latitude),longitude:Number(v.longitude)});toast.success(editing.id?'Clinic updated.':'Clinic added.');setEditing(null);};
 return <><PageHeader title="Manage Clinics" subtitle={`${clinics.length} medical locations`}><button className="btn btn-primary" onClick={()=>setEditing({...EMPTY})}><FiPlus className="me-1"/>Add location</button></PageHeader>
 <div className="row g-3">{clinics.map(c=><div className="col-xl-6" key={c.id}><Panel><div className="d-flex justify-content-between gap-2"><div><span className="badge text-bg-light mb-2">{c.type}</span><h5>{c.name}</h5><p className="small text-muted mb-2">{c.address}</p><p className="small mb-1">{c.phone} · {c.workingHours}</p><span className="small text-muted">{doctorCount[c.id]||0} assigned doctor(s)</span></div><div className="d-flex gap-2"><button className="btn btn-sm btn-outline-primary align-self-start" onClick={()=>setEditing({...c})} aria-label="Edit clinic"><FiEdit2/></button><button className="btn btn-sm btn-outline-danger align-self-start" onClick={()=>setRemoving(c)} aria-label="Delete clinic"><FiTrash2/></button></div></div></Panel></div>)}</div>
 {editing&&<Modal size="lg" title={editing.id?'Edit location':'Add location'} onClose={()=>setEditing(null)} footer={<><button className="btn btn-light" onClick={()=>setEditing(null)}>Cancel</button><button className="btn btn-primary" type="submit" form="clinic-form">Save location</button></>}><form id="clinic-form" onSubmit={save}><div className="row g-3">
 {[["name","Location name"],["area","Area / District"],["address","Full address"],["city","City"],["phone","Phone number"],["whatsapp","WhatsApp number"],["email","Email"],["website","Website URL"],["facebook","Facebook URL"],["instagram","Instagram URL"],["latitude","Latitude"],["longitude","Longitude"],["workingHours","Working hours summary"],["openingTime","Opening time"],["closingTime","Closing time"]].map(([name,label])=><div className="col-md-6" key={name}><label className="form-label">{label}{['name','address','phone','latitude','longitude'].includes(name)?' *':''}</label><input className="form-control" name={name} defaultValue={editing[name]??''} required={['name','address','phone','latitude','longitude'].includes(name)}/></div>)}
 <div className="col-md-6"><label className="form-label">Location type</label><select className="form-select" name="type" defaultValue={editing.type||'Medical Center'}><option>Medical Center</option><option>Private Clinic</option></select></div>
 <div className="col-12"><label className="form-label">Working days</label><div>{DAYS.map(d=><label className="form-check form-check-inline" key={d}><input className="form-check-input" type="checkbox" name="workingDays" value={d} defaultChecked={(editing.workingDays||EMPTY.workingDays).includes(d)}/><span className="form-check-label">{d.slice(0,3)}</span></label>)}</div></div>
 <div className="col-12"><label className="form-label">Description</label><textarea className="form-control" name="description" rows="2" defaultValue={editing.description||''}/></div>
 </div></form></Modal>}
 {removing&&<ConfirmDialog title="Delete location" message={`Delete ${removing.name}? Doctors assigned to this location will become unassigned. Existing appointments will remain in the demo records.`} confirmLabel="Delete" onConfirm={()=>{deleteClinic(removing.id);setRemoving(null);toast.success('Location deleted.')}} onClose={()=>setRemoving(null)}/>}
 </>;
}
