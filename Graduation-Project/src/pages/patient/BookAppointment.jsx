import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiCheckCircle, FiMapPin, FiPhone, FiNavigation } from 'react-icons/fi';
import BookingSteps from '../../components/appointments/BookingSteps';
import TimeSlots from '../../components/appointments/TimeSlots';
import BookingCalendar from '../../components/calendar/BookingCalendar';
import Avatar from '../../components/common/Avatar';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import Panel from '../../components/common/Panel';
import useAuth from '../../hooks/useAuth';
import useData from '../../hooks/useData';
import { formatDate, formatTime } from '../../utils/dates';
import { getDaySlots, isBookableDate } from '../../utils/schedule';
import { distanceKm, mapsUrl } from '../../utils/location';

const STEPS = ['Clinic', 'Specialty', 'Doctor', 'Date & time', 'Confirm'];
export default function BookAppointment() {
  const { user } = useAuth();
  const { clinics = [], doctors, appointments, bookAppointment } = useData();
  const [params] = useSearchParams();
  const initialDoctor = doctors.find(d => d.id === params.get('doctor') && d.available);
  const initialDate = initialDoctor && isBookableDate(initialDoctor, params.get('date')) ? params.get('date') : '';
  const initialTime = initialDate ? getDaySlots(initialDoctor, initialDate, appointments).find(slot => slot.time === params.get('time') && slot.available)?.time || '' : '';
  const [step,setStep]=useState(initialDoctor ? (initialTime ? 4 : 3) : params.get('clinic') ? 1 : 0); const [clinicId,setClinicId]=useState(params.get('clinic') || initialDoctor?.clinicId || '');
  const [specialty,setSpecialty]=useState(initialDoctor?.specialty || ''); const [doctorId,setDoctorId]=useState(initialDoctor?.id || '');
  const [date,setDate]=useState(initialDate); const [time,setTime]=useState(initialTime); const [reason,setReason]=useState(''); const [booked,setBooked]=useState(null);
  const [position,setPosition]=useState(null); const [locating,setLocating]=useState(false);
  const clinic=clinics.find(c=>c.id===clinicId); const doctor=doctors.find(d=>d.id===doctorId);
  const orderedClinics = useMemo(() => clinics.map(c => ({ ...c, distance: position ? distanceKm(position,c) : null })).sort((a,b) => a.distance == null ? 0 : b.distance == null ? -1 : a.distance-b.distance), [clinics,position]);
  const findNearby = () => { if (!navigator.geolocation) return toast.error('Location is not supported by this browser.'); setLocating(true); navigator.geolocation.getCurrentPosition(({coords})=>{setPosition({latitude:coords.latitude,longitude:coords.longitude});setLocating(false);toast.success('Clinics sorted by distance.');},()=>{setLocating(false);toast.error('Location permission was not granted. You can browse all locations.');},{enableHighAccuracy:true,timeout:10000}); };
  const specialties=useMemo(()=>[...new Set(doctors.filter(d=>d.available&&d.clinicId===clinicId).map(d=>d.specialty))].sort(),[doctors,clinicId]);
  const clinicDoctors=doctors.filter(d=>d.available&&d.clinicId===clinicId&&(!specialty||d.specialty===specialty));
  const slots=getDaySlots(doctor,date,appointments);
  const chooseClinic=(id)=>{setClinicId(id);setSpecialty('');setDoctorId('');setDate('');setTime('');setStep(1);};
  const chooseSpecialty=(value)=>{setSpecialty(value);setDoctorId('');setDate('');setTime('');setStep(2);};
  const chooseDoctor=(id)=>{setDoctorId(id);setDate('');setTime('');setStep(3);};
  const confirm=()=>{const result=bookAppointment({patient:user,doctorId,date,time,reason});if(result.error){toast.error(result.error);setTime('');setStep(3);return;}setBooked(result.appointment);toast.success('Appointment request submitted.');};
  const restart=()=>{setBooked(null);setStep(0);setClinicId('');setSpecialty('');setDoctorId('');setDate('');setTime('');setReason('');};
  if(booked)return <Panel><EmptyState icon={FiCheckCircle} title="Appointment request submitted" message={`${booked.doctorName} · ${formatDate(booked.date)} at ${formatTime(booked.time)}`}><p>Appointment ID: <strong>{booked.id}</strong></p><p className="text-muted small">Status: Pending confirmation. Reception will assign your queue number after confirming the appointment.</p><div className="d-flex gap-2 justify-content-center flex-wrap"><Link to="/my-appointments" className="btn btn-primary">View my appointments</Link><button className="btn btn-outline-primary" onClick={restart}>Book another</button></div></EmptyState></Panel>;
  return <>
    <PageHeader title="Book an Appointment" subtitle="Follow the steps to find a location, choose a specialty and book your visit."/>
    <BookingSteps steps={STEPS} current={step}/>
    <div className="alert alert-info py-2 small">Step {step+1} of {STEPS.length}: {['Choose the medical location you want to visit.','Select the medical specialty you need.','Choose an available doctor at this location.','Pick an available date and time.','Review your details before submitting.'][step]}</div>
    {step===0&&<><div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3"><p className="small text-muted mb-0">Choose a location. You can sort by distance using your current location.</p><button className="btn btn-outline-primary btn-sm" onClick={findNearby} disabled={locating}><FiNavigation className="me-1"/>{locating?'Finding location…':position?'Update location':'Find nearest'}</button></div><div className="row g-3">{orderedClinics.map(c=><div className="col-md-6 col-xl-4" key={c.id}><button className={`mq-card w-100 h-100 p-3 text-start ${clinicId===c.id?'border-primary':''}`} onClick={()=>chooseClinic(c.id)}><span className="badge text-bg-light mb-2">{c.type}</span><h5>{c.name}</h5>{c.distance!=null&&<span className="badge text-bg-primary mb-2">{c.distance.toFixed(1)} km away</span>}<p className="small text-muted"><FiMapPin className="me-1"/>{c.address}</p><p className="small mb-1">{c.workingHours}</p><p className="small text-muted mb-0">{doctors.filter(d=>d.clinicId===c.id&&d.available).length} available doctors</p></button></div>)}</div>{!clinics.length&&<EmptyState title="No medical locations available"/>}</>}
    {step===1&&<Panel title={`Choose a specialty · ${clinic?.name}`}><div className="row g-3">{specialties.map(s=><div className="col-sm-6 col-lg-4" key={s}><button className="btn btn-outline-primary w-100 py-3" onClick={()=>chooseSpecialty(s)}>{s}</button></div>)}{!specialties.length&&<div className="col-12"><EmptyState title="No specialties available at this location" message="Please choose another location."/></div>}</div><button className="btn btn-light mt-3" onClick={()=>setStep(0)}>Back to locations</button></Panel>}
    {step===2&&<><div className="d-flex justify-content-between align-items-center mb-3"><div><h5 className="mb-1">{specialty}</h5><p className="text-muted small mb-0">Doctors at {clinic?.name}</p></div><button className="btn btn-light btn-sm" onClick={()=>setStep(1)}>Change specialty</button></div><div className="row g-3">{clinicDoctors.map(d=><div className="col-md-6 col-xl-4" key={d.id}><button className="mq-card w-100 h-100 p-3 text-start d-flex gap-3 align-items-center" onClick={()=>chooseDoctor(d.id)}><Avatar name={d.name} src={d.photo} size={60}/><span><strong className="d-block">{d.name}</strong><span className="small text-muted d-block">{d.experience} years experience</span><span className="small text-primary">{d.fee} EGP</span></span></button></div>)}</div>{!clinicDoctors.length&&<EmptyState title="No doctors found"/>}</>}
    {step===3&&doctor&&<><div className="mq-card p-3 mb-3 d-flex justify-content-between flex-wrap gap-2"><div><strong>{doctor.name}</strong><div className="small text-muted">{doctor.specialty} · {clinic?.name}</div></div><button className="btn btn-light btn-sm" onClick={()=>setStep(2)}>Change doctor</button></div><div className="row g-3"><div className="col-lg-6"><Panel title="Select a date"><BookingCalendar doctor={doctor} selected={date} onSelect={v=>{setDate(v);setTime('');}}/></Panel></div><div className="col-lg-6"><Panel title="Available time slots">{!date&&<EmptyState title="Choose a date first" message="Unavailable dates are disabled."/>}{date&&<><p className="fw-semibold">{formatDate(date)}</p><TimeSlots slots={slots} selected={time} onSelect={setTime}/></>}</Panel></div></div><div className="d-flex justify-content-between mt-3"><button className="btn btn-light" onClick={()=>setStep(2)}>Back</button><button className="btn btn-primary" disabled={!date||!time} onClick={()=>setStep(4)}>Review booking</button></div></>}
    {step===4&&doctor&&clinic&&<div className="row justify-content-center"><div className="col-lg-8"><Panel title="Review your appointment"><dl className="row"><dt className="col-sm-4">Patient</dt><dd className="col-sm-8">{user.name} · {user.phone}</dd><dt className="col-sm-4">Location</dt><dd className="col-sm-8">{clinic.name}<div className="small text-muted">{clinic.address}</div><a href={mapsUrl(clinic)} target="_blank" rel="noreferrer" className="small"><FiNavigation className="me-1"/>Directions</a></dd><dt className="col-sm-4">Contact</dt><dd className="col-sm-8"><a href={`tel:${clinic.phone}`}><FiPhone className="me-1"/>{clinic.phone}</a></dd><dt className="col-sm-4">Doctor</dt><dd className="col-sm-8">{doctor.name} · {doctor.specialty}</dd><dt className="col-sm-4">Date</dt><dd className="col-sm-8">{formatDate(date)}</dd><dt className="col-sm-4">Time</dt><dd className="col-sm-8">{formatTime(time)}</dd><dt className="col-sm-4">Fee</dt><dd className="col-sm-8">{doctor.fee} EGP (pay at clinic)</dd></dl><label className="form-label" htmlFor="reason">Reason for visit (optional)</label><textarea id="reason" className="form-control mb-3" rows="3" maxLength="200" value={reason} onChange={e=>setReason(e.target.value)}/><div className="d-flex justify-content-between"><button className="btn btn-light" onClick={()=>setStep(3)}>Back</button><button className="btn btn-primary" onClick={confirm}>Confirm booking</button></div></Panel></div></div>}
  </>;
}
