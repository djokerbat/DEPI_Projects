import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

// Patient-only area.
export default function ProtectedRoutes() {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (user.role !== 'patient') return <Navigate to={user.role === 'admin' ? '/admin' : '/reception'} replace />;
  return <Outlet />;
}
