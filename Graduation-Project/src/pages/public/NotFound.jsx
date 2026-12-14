import { Link } from 'react-router-dom';
import { FiCompass } from 'react-icons/fi';
import EmptyState from '../../components/common/EmptyState';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <div className="py-5">
      <EmptyState icon={FiCompass} title="404 · Page not found" message="The page you are looking for does not exist or has moved.">
        <Link to="/" className="btn btn-primary">Back to home</Link>
      </EmptyState>
    </div>
  );
}
