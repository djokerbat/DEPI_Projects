import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
export default function ReceptionistRoutes() {
 const { user } = useAuth(); const location = useLocation();
 if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
 if (user.role !== 'receptionist') return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
 return <Outlet />;
}
