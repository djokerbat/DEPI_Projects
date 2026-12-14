import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiMapPin, FiNavigation, FiPhone, FiSearch, FiMessageCircle } from 'react-icons/fi';
import PageHeader from '../../components/common/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import useData from '../../hooks/useData';
import { distanceKm, mapsUrl } from '../../utils/location';

export default function Clinics() {
  const { clinics = [], doctors = [] } = useData();
  const [position, setPosition] = useState(null);
  const [locating, setLocating] = useState(false);
  const [area, setArea] = useState('');
  const [type, setType] = useState('');
  const [search, setSearch] = useState('');
  const areas = [...new Set(clinics.map((c) => c.area).filter(Boolean))].sort();
  const requestLocation = () => {
    if (!navigator.geolocation) return toast.error('Location is not supported by this browser.');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      setPosition({ latitude: coords.latitude, longitude: coords.longitude });
      setLocating(false); toast.success('Your location was detected.');
    }, () => { setLocating(false); toast.error('Location permission was not granted. You can choose an area manually.'); }, { enableHighAccuracy: true, timeout: 10000 });
  };
  const list = useMemo(() => clinics.filter((c) => (!area || c.area === area) && (!type || c.type === type) && `${c.name} ${c.address} ${c.area}`.toLowerCase().includes(search.toLowerCase())).map((c) => ({ ...c, distance: position ? distanceKm(position, c) : null })).sort((a,b) => a.distance == null ? 0 : b.distance == null ? -1 : a.distance-b.distance), [clinics, area, type, search, position]);
  return <>
    <PageHeader title="Find a Clinic" subtitle="Discover medical centers and private clinics, compare locations and contact details." />
    <div className="mq-card p-3 p-lg-4 mb-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
        <div><h5 className="mb-1">Find the nearest care</h5><p className="text-muted small mb-0">Allow location access to sort places by distance.</p></div>
        <button className="btn btn-primary" onClick={requestLocation} disabled={locating}><FiNavigation className="me-2"/>{locating ? 'Finding location…' : position ? 'Update my location' : 'Use my location'}</button>
      </div>
      {position && <div className="alert alert-success py-2 mb-3 small">Location detected. Results are sorted from nearest to farthest.</div>}
      <div className="row g-2">
        <div className="col-md-5"><input className="form-control" placeholder="Search clinic or address" value={search} onChange={(e)=>setSearch(e.target.value)}/></div>
        <div className="col-md-3"><select className="form-select" value={type} onChange={(e)=>setType(e.target.value)}><option value="">All place types</option><option>Medical Center</option><option>Private Clinic</option></select></div>
        <div className="col-md-4"><select className="form-select" value={area} onChange={(e)=>setArea(e.target.value)}><option value="">All areas</option>{areas.map((a)=><option key={a}>{a}</option>)}</select></div>
      </div>
    </div>
    {list.length ? <div className="row g-3">{list.map((c)=><div className="col-lg-6" key={c.id}><article className="mq-card p-3 p-lg-4 h-100">
      <div className="d-flex justify-content-between gap-2 align-items-start"><div><span className="badge text-bg-light mb-2">{c.type}</span><h5 className="mb-1">{c.name}</h5><p className="text-muted small mb-2"><FiMapPin className="me-1"/>{c.address}</p></div>{c.distance != null && <span className="badge text-bg-primary">{c.distance.toFixed(1)} km</span>}</div>
      <p className="small mb-2">{c.description}</p><div className="small text-muted mb-3"><strong>Working hours:</strong> {c.workingHours}</div>
      <div className="d-flex flex-wrap gap-2 mb-3"><a className="btn btn-sm btn-outline-primary" href={`tel:${c.phone}`}><FiPhone className="me-1"/>Call</a><a className="btn btn-sm btn-outline-success" href={`https://wa.me/${String(c.whatsapp).replace(/\D/g,'')}`} target="_blank" rel="noreferrer"><FiMessageCircle className="me-1"/>WhatsApp</a><a className="btn btn-sm btn-outline-secondary" href={mapsUrl(c)} target="_blank" rel="noreferrer"><FiNavigation className="me-1"/>Directions</a>{c.website && <a className="btn btn-sm btn-light" href={c.website} target="_blank" rel="noreferrer">Website</a>}{c.facebook && <a className="btn btn-sm btn-light" href={c.facebook} target="_blank" rel="noreferrer">Facebook</a>}{c.instagram && <a className="btn btn-sm btn-light" href={c.instagram} target="_blank" rel="noreferrer">Instagram</a>}</div>
      <div className="border-top pt-3"><div className="small fw-semibold mb-2">Doctors at this location</div><div className="d-flex flex-wrap gap-2">{doctors.filter(d=>d.clinicId===c.id).map(d=><span className="badge rounded-pill text-bg-light" key={d.id}>{d.name} · {d.specialty}</span>)}{!doctors.some(d=>d.clinicId===c.id)&&<span className="small text-muted">No doctors assigned yet.</span>}</div></div>
      <div className="small text-muted mt-3">{c.phone} {c.email ? <>· <a href={`mailto:${c.email}`}>{c.email}</a></> : ''}</div><Link className="btn btn-primary w-100 mt-3" to={`/book-appointment?clinic=${c.id}`}>Book at this location</Link>
    </article></div>)}</div> : <EmptyState icon={FiSearch} title="No clinics found" message="Try changing your search or filters."/>}
  </>;
}
