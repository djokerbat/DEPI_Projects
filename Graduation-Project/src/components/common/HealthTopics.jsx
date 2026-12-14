import { FiCheckCircle } from 'react-icons/fi';
import useHealthTopics from '../../hooks/useHealthTopics';
import Loading from './Loading';

export default function HealthTopics({ columns = 'col-12' }) {
  const { topics, loading, isFallback } = useHealthTopics();
  if (loading) return <Loading label="Loading health topics…" />;
  return (
    <>
      <ul className="row g-2 list-unstyled mb-2">
        {topics.map((topic) => (
          <li key={topic.id} className={`${columns} d-flex gap-2 align-items-start`}>
            <FiCheckCircle className="text-primary mt-1 flex-shrink-0" aria-hidden="true" />
            <span>{topic.title}</span>
          </li>
        ))}
      </ul>
      <p className="small text-muted mb-0">
        {isFallback ? 'Showing saved sample topics (the health API could not be reached).' : 'Source: MyHealthfinder API, health.gov.'}
      </p>
    </>
  );
}
