import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { homePath } from '../components/layout/navigation';
import useAuth from '../hooks/useAuth';

// Login/Register: signed-in users are sent to where they were going, or to their dashboard.
export default function GuestRoutes() {
  const { user } = useAuth();
  const { state } = useLocation();
  if (!user) return <Outlet />;
  const from = state?.from;
  const allowed = from && ((user.role === 'admin' && from.startsWith('/admin')) || (user.role === 'receptionist' && from.startsWith('/reception')) || (user.role === 'patient' && !from.startsWith('/admin') && !from.startsWith('/reception')));
  return <Navigate to={allowed ? from : homePath(user)} replace />;
}
