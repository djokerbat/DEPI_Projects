import { FiAlertTriangle } from 'react-icons/fi';
import EmptyState from '../../components/common/EmptyState';

export default function RouteError() {
  return (
    <div className="py-5">
      <EmptyState icon={FiAlertTriangle} title="Something went wrong" message="Please reload the page. If it keeps happening, clear this site's data.">
<a href={import.meta.env.BASE_URL} className="btn btn-primary">Reload MediQueue</a>      </EmptyState>
    </div>
  );
}
