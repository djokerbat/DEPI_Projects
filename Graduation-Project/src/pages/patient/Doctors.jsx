import { useMemo, useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import DoctorCard from '../../components/doctors/DoctorCard';
import useData from '../../hooks/useData';

const SORTS = {
  name: { label: 'Name (A–Z)', compare: (a, b) => a.name.localeCompare(b.name) },
  experience: { label: 'Most experienced', compare: (a, b) => b.experience - a.experience },
  feeLow: { label: 'Fee: low to high', compare: (a, b) => a.fee - b.fee },
  feeHigh: { label: 'Fee: high to low', compare: (a, b) => b.fee - a.fee },
};

export default function Doctors() {
  const { doctors, clinics = [] } = useData();
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [clinicId, setClinicId] = useState('');
  const [sort, setSort] = useState('name');
  const specialties = useMemo(() => [...new Set(doctors.map((d) => d.specialty))].sort(), [doctors]);

  const term = search.trim().toLowerCase();
  const results = doctors
    .filter((d) => (!specialty || d.specialty === specialty) && (!clinicId || d.clinicId === clinicId) && `${d.name} ${d.specialty}`.toLowerCase().includes(term))
    .sort(SORTS[sort].compare);

  const reset = () => { setSearch(''); setSpecialty(''); setClinicId(''); };

  return (
    <>
      <PageHeader title="Doctors" subtitle={`${results.length} of ${doctors.length} doctors`} />
      <div className="row g-2 mb-4">
        <div className="col-md-4">
          <input type="search" className="form-control" placeholder="Search by name or specialty" aria-label="Search doctors" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="col-6 col-md-3">
          <select className="form-select" aria-label="Filter by specialty" value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
            <option value="">All specialties</option>
            {specialties.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="col-6 col-md-3">
          <select className="form-select" aria-label="Filter by clinic" value={clinicId} onChange={(e) => setClinicId(e.target.value)}>
            <option value="">All locations</option>
            {clinics.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="col-6 col-md-2">
          <select className="form-select" aria-label="Sort doctors" value={sort} onChange={(e) => setSort(e.target.value)}>
            {Object.entries(SORTS).map(([key, s]) => <option key={key} value={key}>{s.label}</option>)}
          </select>
        </div>
      </div>
      {results.length ? (
        <div className="row g-3">
          {results.map((d) => <div key={d.id} className="col-sm-6 col-xl-3"><DoctorCard doctor={d} /></div>)}
        </div>
      ) : (
        <EmptyState icon={FiSearch} title="No doctors match your search">
          <button type="button" className="btn btn-outline-primary btn-sm" onClick={reset}>Clear filters</button>
        </EmptyState>
      )}
    </>
  );
}
