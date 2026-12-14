import useData from '../../hooks/useData';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { Link } from 'react-router-dom';
import { About, FeaturedDoctors, Features, FinalCta, Hero, HowItWorks, TrustBar } from './LandingSections';

export default function Landing() {
  useDocumentTitle('Smart clinic appointments');
  const { doctors, appointments } = useData();
  return (
    <>
      <Hero />
      <TrustBar doctors={doctors} appointments={appointments} />
      <HowItWorks />
      <Features />
      <FeaturedDoctors doctors={doctors.slice(0, 4)} />
      <About />
      <FinalCta />
      <div className="container text-center py-4"><p className="text-muted mb-2">Are you a clinic or medical center?</p><Link to="/join-clinic" className="btn btn-outline-primary">Join MediQueue as a clinic</Link></div>
    </>
  );
}
